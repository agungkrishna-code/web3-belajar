# Pondasi: docs belajar fondasi pemrograman untuk Web3

Materi tahap 1 dalam bahasa Indonesia: JavaScript modern, npm, TypeScript strict, async/await, JSON dan API, BigInt, Git, GitHub, pemeriksaan saran AI, dan dasar React. Lab memakai data lokal.

Ini titik masuk sebelum [docs fondasi blockchain dan Web3](../docs/). Tahap berikutnya memakai istilah dan kode dari docs ini.

## Menjalankan

Jalankan `npm ci` dan `npm run dev` dari akar repo. Buka jalur `/fundamentals/` pada alamat lokal yang tampil.


## Isi

- 17 bab materi: runtime JavaScript, tipe, fungsi, array, module, promise, async/await, JSON, HTTP, BigInt, Number, TypeScript, generics, tipe API, Git, GitHub, dan proyek Next.js.
- 13 lab interaktif: tipe dan kesamaan, closure, daftar transaksi, event loop, simulator async, validasi JSON, status HTTP, konversi unit, batas bilangan bulat aman, narrowing, utility type, Git staging, dan daftar uji proyek. Perbandingan Number dan BigInt juga tersedia di pembuka.
- 1 proyek akhir: dashboard `Denominasi` dengan route API, validasi runtime, fetch, AbortController, loading/error/empty state, dan format BigInt.
- 20 soal uji kompetensi dengan pembahasan setiap jawaban.
- Pencarian materi, daftar isi per bab, mode terang dan gelap, progres per bab, checklist proyek, navigasi mobile, dan toolbar mengambang (daftar isi, lanjut, ke atas).

## Peta bab

| Bab | Topik |
| --- | --- |
| 01 | Cara JavaScript berjalan |
| 02 | Nilai, tipe, dan kesamaan |
| 03 | Fungsi dan closure |
| 04 | Array dan object |
| 05 | Module dan struktur |
| 06 | Promise dan event loop |
| 07 | Async, await, error |
| 08 | JSON |
| 09 | HTTP dan API |
| 10 | BigInt dan wei |
| 11 | Number dan presisi |
| 12 | TypeScript dasar |
| 13 | Generics dan utility |
| 14 | Tipe API dan runtime |
| 15 | Git dari nol |
| 16 | GitHub dan kolaborasi |
| 17 | Proyek Next.js |
| 18 | Uji kompetensi 20 soal |
| 19 | Glosarium dan cheatsheet |
| 20 | Sumber belajar |

## Enam target

1. Menulis JavaScript modern dan mengelola modul, paket npm, serta lockfile.
2. Memahami asynchronous programming: promise, microtask, async/await, error, dan pembatalan.
3. Mengambil dan memvalidasi data dari API.
4. Menulis TypeScript strict dan memakai props, state, serta efek React di Next.js.
5. Menghitung nilai token dengan BigInt tanpa kehilangan presisi.
6. Memeriksa saran AI dan perubahan kode sebelum membuat commit serta pull request.

## Struktur file

- Materi ada di [src/content/fundamentals/](./).
- [Logika lab](../../labs/fundamentals/index.js) dan [bank soal](../../quizzes/fundamentals.json) dimuat per seri.
- Lihat [panduan proyek](../../../README.md) untuk menambah bab atau menjalankan pengujian.


## Asumsi versi

- Browser modern dengan BigInt, `toSorted()` dan `AbortSignal.any()`.
- TypeScript 6.0.3 dengan `"strict": true` dan `"target": "ES2022"`.
- Next.js App Router, create-next-app dan eslint-config-next 16.5.3, React dan React DOM 19.3.1.
- Node.js 24 LTS dan npm.
- Git 2.40 atau lebih baru. Perintah `git switch` dan `git restore` dipakai.
- Viem disebut sebagai pembanding untuk `parseUnits`, tetapi tidak dipasang di docs ini.

Ikuti perintah Bab 17 di folder terpisah. Jalankan `npm run lint`, `npm run typecheck`, dan `npm run build` di `denominasi`. Simpan `package-lock.json` untuk pemasangan ulang dengan `npm ci`.

## Catatan teknis

- Semua lab berjalan di browser dengan JavaScript biasa. Tidak ada request jaringan, API key, atau data yang dikirim.
- Angka di lab dihitung nyata di browser, termasuk konversi BigInt dan event loop. Respons API dan latency adalah simulasi yang diberi label.
- Progres, checklist, dan skor tersimpan di `localStorage` perangkat. Kunci penyimpanan: `pondasi.progress.v1`, `pondasi.quiz.v1`, `pondasi.project.v1`, dan `bukubesar.theme`.
- Batas lulus ujian adalah 16 dari 20.
- Simpan materi untuk penggunaan offline melalui Belajarku. Mengunduh dependensi, mengakses GitHub, dan membuka referensi eksternal memerlukan internet.
- Contoh kode tidak dijalankan di docs ini. Untuk menjalankannya, buat proyek Next.js sendiri dan ikuti Bab 17.

## Batas cakupan

Bab 17 memperkenalkan JSX, komponen, props, state, dan efek melalui tabel aset contoh. Proyek tidak memerlukan dompet, dana, autentikasi, database, atau smart contract.

## Lisensi

[MIT](../../../LICENSE) © 2026 agungkrishna-code.
