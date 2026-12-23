<p align="center">
  <img src="public/assets/blocks.svg" width="224" height="161" alt="Blok Ethereum terhubung ke kode, kontrak, dan perisai keamanan.">
</p>

<h1 align="center"><img src="public/assets/book.svg" width="30" height="30" alt=""> Buku Besar Web3</h1>

<p align="center">
  Buku interaktif berbahasa Indonesia untuk membangun aplikasi Ethereum.<br>
  Mulai dengan menghitung saldo token di JavaScript, lalu tulis dan uji kontrak pertamamu.
</p>

<p align="center">
  <a href="curriculum/edition.json"><img src="https://img.shields.io/badge/Kurikulum-2026.2-2054ed?style=flat-square" width="116" height="20" alt="Kurikulum 2026.2"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisensi-MIT-2054ed?style=flat-square" width="78" height="20" alt="Lisensi MIT"></a>
</p>

<p align="center">
  <strong><a href="https://agungkrishna-code.github.io/web3-belajar/fundamentals/#runtime">Baca bab pertama</a></strong> ·
  <a href="https://agungkrishna-code.github.io/web3-belajar/">Buka ruang belajar</a> ·
  <a href="#proyek-minivault">Lihat proyek MiniVault</a> ·
  <a href="#menjalankan-situs-di-komputer-sendiri">Jalankan lokal</a>
</p>

> **[Coba jumlahkan 0,1 dan 0,2 ETH](https://agungkrishna-code.github.io/web3-belajar/fundamentals/#prec-title)**
>
> Di JavaScript, `0.1 + 0.2` menghasilkan `0.30000000000000004`. Ubah salah satu angka di lab, lalu bandingkan hasil `Number` dengan penjumlahan `BigInt` dalam wei, satuan terkecil ETH.

## Jalur belajar

**7 seri · 128 bab · 85 lab interaktif · 135 soal kuis**

Pilih nama seri untuk belajar di situs. Kolom **Materi** membuka folder sumber dan panduan tiap seri di GitHub.

| Seri | Yang kamu kerjakan | Materi |
| :--- | :--- | :--- |
| [01 · Pondasi](https://agungkrishna-code.github.io/web3-belajar/fundamentals/) | Baca data API dengan TypeScript dan hitung saldo token dengan `BigInt`. | [17 bab, 13 lab](src/content/fundamentals/) |
| [02 · Fondasi Web3](https://agungkrishna-code.github.io/web3-belajar/docs/) | Ikuti transaksi dari wallet ke blok. Bandingkan biaya Ethereum dan Layer 2. | [12 bab, 10 lab](src/content/docs/) |
| [03 · Kontrak](https://agungkrishna-code.github.io/web3-belajar/solidity/) | Tulis lima kontrak Solidity, termasuk kontrak pemungutan suara dan token sederhana. | [20 bab, 11 lab](src/content/solidity/) |
| [04 · Perkakas](https://agungkrishna-code.github.io/web3-belajar/tools/) | Uji setoran dan penarikan MiniVault dengan Foundry di jaringan lokal Anvil. | [20 bab, 13 lab](src/content/tools/) |
| [05 · Jembatan](https://agungkrishna-code.github.io/web3-belajar/nextjs/) | Bangun antarmuka Next.js untuk membaca saldo dan memantau transaksi dengan Wagmi dan Viem. | [17 bab, 12 lab](src/content/nextjs/) |
| [06 · Dermaga](https://agungkrishna-code.github.io/web3-belajar/deploy/) | Deploy MiniVault ke Ethereum Sepolia dan cocokkan kode kontrak di explorer. | [20 bab, 13 lab](src/content/deploy/) |
| [07 · Benteng](https://agungkrishna-code.github.io/web3-belajar/security/) | Periksa izin wallet, hak pemilik kontrak, dan bukti pengujian sebelum rilis. | [22 bab, 13 lab](src/content/security/) |

Kamu bisa membaca, mengerjakan kuis, dan mencoba simulasi tanpa akun atau koneksi wallet. Untuk praktik langsung di Sepolia, siapkan wallet khusus latihan, alamat RPC, dan ETH uji. Jangan gunakan dana sungguhan. Jangan masukkan *seed phrase* ke lab atau catatan.

## Proyek MiniVault

Di [MiniVault.sol](src/examples/MiniVault.sol), dua cara mengirim ETH bisa memberi hasil berbeda. Jika kamu memanggil `deposit()`, kontrak mencatat setoran atas namamu. Jika kamu mengirim ETH langsung ke alamat kontrak, MiniVault menganggapnya donasi. Saldo kontrak bertambah, tetapi jumlah yang bisa kamu tarik tetap sama.

Gunakan kontrak yang sama sepanjang empat seri terakhir:

1. [Uji di Anvil](src/content/tools/proyek-akhir.mdx). Setor 1 ETH uji, tarik sebagian, lalu cocokkan saldo akun dengan catatan kontrak.
2. [Hubungkan antarmuka](src/content/nextjs/proyek.mdx). Cocokkan nilai setoran di layar dengan event `Deposited` pada bukti transaksi.
3. [Deploy ke Sepolia](src/content/deploy/proyek.mdx). Simpan alamat dan ABI hasil kompilasi, lalu uji setoran dan penarikan.
4. [Tinjau keamanan](src/content/security/proyek.mdx). Catat siapa yang bisa menjeda kontrak dan lampirkan hasil uji untuk revisi yang kamu periksa.

<details>
<summary><strong>Melanjutkan proyek dari edisi sebelumnya</strong></summary>

ID bab tetap sama. Progres, penanda, catatan, dan nilai kuis lama tetap terbaca. Daftar kesiapan MiniVault dimulai ulang karena persyaratan buktinya berubah. Saat mengganti ID revisi, periksa lagi bukti untuk kode tersebut.

- [Data token dari API](src/content/fundamentals/proyek.mdx): pastikan nilai besar tetap utuh saat berpindah antara JSON dan `bigint`.
- [Izin wallet](src/content/docs/wallet.mdx): bedakan permintaan koneksi, tanda tangan pesan, dan izin membelanjakan token.
- [Konfigurasi Solidity](src/content/solidity/setup.mdx): cocokkan versi compiler, pustaka, dan target EVM. Baca catatan migrasi sebelum mencoba Solidity 0.9.

Jika kontrak lama belum punya `owner()`, mengganti ABI saja tidak akan menambahkan fungsi itu. Uji kontrak baru di Anvil, lalu hubungkan frontend ke alamat baru dengan ABI hasil kompilasinya. Periksa jaringan, alamat, `owner()`, dan `totalDeposits()` sebelum menyetor ETH uji.

</details>

## Belajarku

Di [beranda](https://agungkrishna-code.github.io/web3-belajar/), tekan <kbd>/</kbd> untuk mencari bab, seri, atau standar seperti `ERC-4626`. Di dalam seri, kamu juga bisa mencari kata dalam isi bab. Pilih **Lanjut belajar** untuk membuka bab yang belum selesai di seri terakhir yang kamu baca.

Gunakan **Tandai bab** untuk menyimpan penanda, **Tulis catatan** untuk mencatat hasil latihan, dan **Atur teks** untuk menyesuaikan ukuran huruf serta jarak baris. Buka **Belajarku** di beranda untuk melihat semuanya, termasuk progres bab dan nilai kuis yang dicatat terpisah.

**Untuk membaca offline**, buka **Belajarku**, pilih **Simpan semua seri untuk dibaca offline**, lalu tunggu konfirmasi. Materi, kuis, dan simulasi lokal bisa dibuka tanpa internet. Tautan luar tetap memerlukan koneksi. Jika browser menghapus sebagian unduhan, buka lagi **Belajarku** saat terhubung ke internet dan pilih tombol yang sama untuk melengkapi berkas yang hilang.

> Progres dan catatan tersimpan di `localStorage` pada browser dan alamat situs yang sama. Menghapus data situs juga menghapus progres dan catatan. Data dari `file://`, situs publik, dan server lokal tidak otomatis berpindah satu sama lain.

## Menjalankan situs di komputer sendiri

Gunakan Node.js 24 dan npm. Dari folder utama repositori, jalankan:

```sh
npm ci
npm run dev
```

Buka alamat yang muncul di terminal, biasanya `http://localhost:4321/`. Gunakan protokol, nama host, dan port yang sama setiap kali membuka situs agar progres lama terbaca.

<details>
<summary><strong>Memeriksa situs dan menjalankan tes browser</strong></summary>

| Perintah | Kegunaan |
| --- | --- |
| `npm run lint` | Periksa JavaScript dan TypeScript dengan Biome. |
| `npm run format:check` | Periksa format berkas tanpa mengubah isinya. |
| `npm run format` | Rapikan berkas JavaScript dan TypeScript. Perintah ini mengubah berkas di komputer kamu. |
| `npm run test:unit` | Uji perhitungan lab, pencarian, dan penyimpanan tanpa membuka browser. |
| `npm run check` | Periksa tipe, komponen Astro, urutan bab, jumlah lab, kuis, dan versi contoh. |
| `npm run build` | Buat beranda dan tujuh halaman seri di `dist/`. |
| `npm run preview` | Buka hasil build di server pratinjau. |
| `npx playwright install chromium` | Pasang Chromium sebelum tes pertama. |
| `npm test` | Bangun situs dan uji alur belajar di Chromium. |
| `npm run test:browsers` | Uji di Chromium, Firefox, dan WebKit setelah memasang browser dan dependensi platform Playwright. |

Untuk menguji ketiga browser, pasang dulu dengan `npx playwright install --with-deps chromium firefox webkit`. Tes simulasi jaringan offline dan perbandingan piksel katalog berjalan di Chromium. Tes tata letak, navigasi papan ketik, dan progres antartab berjalan di ketiga browser.

</details>

<details>
<summary><strong>Menguji mode offline, kompresi, dan GitHub Pages</strong></summary>

```sh
npm run build
npm run preview:compressed
```

Buka `http://127.0.0.1:4334/` dan simpan semua seri lewat **Belajarku**. Service worker aktif setelah kamu meminta unduhan pada hasil build di HTTPS atau localhost. Setelah pembaruan terunduh, tutup semua tab Buku Besar agar versi baru aktif. Mulai ulang server pratinjau setiap kali menguji build baru.

Build menghasilkan berkas Brotli `.br` di samping berkas biasa. Server perlu membaca `Accept-Encoding` dan mengirim `Content-Encoding: br` saat menyajikan versi Brotli.

Untuk [GitHub Pages](.github/workflows/pages.yml), gunakan `BASE_PATH` yang sama saat membangun dan menguji subfolder. Contoh di Bash:

```sh
BASE_PATH=/web3-belajar/ npm run build
BASE_PATH=/web3-belajar/ npx playwright test --project=chromium
BASE_PATH=/web3-belajar/ npm run preview:compressed
```

Buka `http://127.0.0.1:4334/web3-belajar/`. Saat menerbitkan situs, sajikan isi `dist/` di jalur tersebut.

</details>

## Panduan kontributor

Materi ada di [src/content/](src/content/), simulasi di [src/labs/](src/labs/), dan bank soal di [src/quizzes/](src/quizzes/). Jika kamu mengubah MiniVault, periksa juga ABI frontend, perintah Cast di seri deploy, dan kriteria penerimaan di seri keamanan.

Untuk menambahkan simulasi, ikuti contoh [lab gas](src/labs/docs/gas.js). Simpan perhitungan di [modul TypeScript](src/labs/docs/fees.ts), panggil fungsi inisialisasi dari [index.js seri](src/labs/docs/index.js), lalu tambahkan [tes perhitungan](tests/unit/gas.test.ts). Setiap seri memuat latihan pembuka dari `intro.js` jika ada. [Pemuat lab](src/features/labs.ts) mengambil `index.js` saat pembaca mulai berinteraksi atau langsung membuka bab. Gunakan [fungsi bersama](src/labs/shared/) untuk konversi satuan dan pencatatan event.

<details>
<summary><strong>Menulis bab dan menjaga progres pembaca</strong></summary>

Buat berkas seperti `src/content/fundamentals/contoh.mdx`. Nama berkas menjadi ID tautan dan kunci progres. Pilih `order` yang unik dalam seri dan sesuaikan urutan bab di sekitarnya.

```mdx
---
order: 4
title: "Contoh bab"
group: "Bahasa JavaScript"
labs: 0
---

## Contoh bab

Tulis materi di sini.

### Latihan

Coba jalankan contoh di browser.
```

Navigasi memakai `label` jika tersedia, atau `title` jika tidak. Tulis judul `##` di isi bab secara terpisah. Isi `labs` sesuai jumlah lab dan gunakan `tracked: false` untuk halaman pendamping. Untuk mencatat peninjauan bab setelah tanggal acuan edisi, tambahkan `reviewed: "YYYY-MM-DD"`.

Saat build, situs menghitung ulang nomor navigasi, jumlah bab, dan indeks pencarian. Sesuaikan juga ringkasan dan peta belajar yang ditulis manual jika cakupan seri berubah.

</details>

<details>
<summary><strong>Memeriksa contoh kode dan memperbarui kurikulum</strong></summary>

[Konfigurasi edisi](curriculum/edition.json) memuat tanggal acuan, target EVM, alat eksternal, dan paket tiap seri. Bagian sumber di setiap seri menampilkan data ini. [Dependensi latihan](curriculum/package.json) terpisah dari [dependensi situs](package.json).

Saat memperbarui SVGO atau `solc`, periksa juga bagian `overrides` di kedua `package.json`. Situs memakai `css-select` 7 untuk menarik `domutils` yang sudah diperbaiki. Contoh Solidity memakai `tmp` 0.2.7. Tinjau kembali pilihan ini dengan `npm audit` dan `npm audit --prefix curriculum`, lalu uji build dan contoh kontrak sebelum menghapus batasan versi.

Setelah `npm ci` di folder utama, jalankan:

```sh
npm ci --prefix curriculum --ignore-scripts
npm run check:examples
npm --prefix curriculum test -- --forge
npm run review:curriculum
```

- `check:examples` membangun situs dan mengambil kode yang diterima pembaca lewat tombol **Salin**. Skrip mengompilasi kontrak, mencocokkan ABI MiniVault, dan memeriksa tipe proyek seri 01 dan 05. Hasilnya ada di `curriculum/.cache/projects/`. Ulangi setelah mengubah MDX.
- `--forge` menguji lima proyek Solidity dan MiniVault secara lokal dari hasil build tadi. Pengujian pertama memerlukan Git dan internet untuk mengambil `forge-std` dan compiler. Tes ini tidak mengirim transaksi ke jaringan publik.
- `review:curriculum` membandingkan versi acuan dengan rilis npm, menandai materi yang perlu ditinjau setelah 30 hari, dan memeriksa tautan HTTPS di MDX. HTTP 404 atau 410 membuat pemeriksaan gagal. Periksa juga tautan yang belum bisa dipastikan, misalnya karena penyedia membatasi permintaan.

[GitHub Actions](.github/workflows/curriculum.yml) menjalankan pemeriksaan pada setiap pull request, setiap tanggal 1, dan saat dipicu manual. Laporan daring tersedia di ringkasan proses bulanan dan manual. Sebelum menerbitkan perubahan, baca catatan rilis, cek status jaringan dan layanan di sumber resmi, lalu sesuaikan materi, lab, dan kuis serta jalankan tes. Rilis baru tidak otomatis mengubah materi.

</details>

<details>
<summary><strong>Menelusuri struktur proyek</strong></summary>

| Lokasi | Isi |
| --- | --- |
| [src/pages/](src/pages/) | Halaman Astro untuk beranda dan tujuh seri dengan URL dan ID bab yang tetap. |
| [content.config.ts](src/content.config.ts) dan [series.json](src/lib/series.json) | Skema MDX, metadata seri, dan ambang lulus kuis. |
| [catalog.ts](src/lib/catalog.ts) | Urutan bab, data navigasi, pencarian, dan ringkasan progres. |
| [QuizForm.tsx](src/components/QuizForm.tsx) dan [lab](src/labs/) | Kuis React dengan indeks jawaban mulai dari 0. Lab memakai JavaScript, DOM, data simulasi, dan Web Crypto API. |
| [src/features/](src/features/) | Navigasi, tema, pencarian, progres, dan pengelolaan unduhan offline. |
| [storage.ts](src/lib/storage.ts) dan [model.ts](src/features/progress/model.ts) | Kunci penyimpanan, validasi catatan dan skor, serta pembaruan antartab. Pertahankan kunci lama agar data pembaca tetap terbaca. |
| [src/styles/](src/styles/) | Gaya dasar di `base/`, pola lab bersama di `labs/`, dan gaya tiap seri. Komponen memakai utilitas Tailwind CSS. Shiki mewarnai kode saat build. |
| [public/assets/](public/assets/) | Logo, ilustrasi, font DM Sans, dan lisensi font. |
| [AGENTS.md](AGENTS.md) | Aturan penggunaan [skill Antislop](.codex/skills/) khusus proyek. |

</details>

## Lisensi

[MIT](LICENSE) © 2026 agungkrishna-code.
