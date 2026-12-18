# Buku Besar

Tujuh seri belajar berbahasa Indonesia untuk belajar Web3, dari fondasi pemrograman sampai deploy dApp ke testnet, ditutup dengan keamanan smart contract. Semua materi berjalan di browser, tanpa akun, tanpa backend aplikasi, dan tanpa wallet yang terhubung. Progres belajar disimpan di `localStorage` perangkat.

## Isi

| Folder | Topik | Ukuran |
| --- | --- | --- |
| [`fundamentals/`](src/content/fundamentals/) | Fondasi pemrograman: JavaScript, TypeScript, async/await, JSON dan API, Git, BigInt | 17 bab, 13 lab, 1 proyek Next.js, 20 soal |
| [`docs/`](src/content/docs/) | Fondasi blockchain dan Web3, 10 konsep dasar, Web2 vs Web3, studi kasus wallet | 12 bab, 10 lab, 15 soal |
| [`solidity/`](src/content/solidity/) | Solidity, EVM, ERC-20/721/1155, OpenZeppelin, deploy | 20 bab, 11 lab, 5 proyek, 20 soal |
| [`tools/`](src/content/tools/) | Foundry, Remix, test, fuzz, invariant, Anvil, Cast, fork test | 20 bab, 13 lab, proyek MiniVault, 20 soal |
| [`nextjs/`](src/content/nextjs/) | Next.js, TypeScript, Wagmi, Viem, MetaMask, frontend dApp | 17 bab, 12 lab, proyek MiniVault dApp, 20 soal |
| [`deploy/`](src/content/deploy/) | RPC, Sepolia, faucet, deploy, verifikasi, gas, explorer, frontend testnet | 20 bab, 13 lab, proyek MiniVault ke Sepolia, 20 soal |
| [`security/`](src/content/security/) | Keamanan smart contract: reentrancy, akses, integer, oracle, MEV, flash loan, signature, audit, DeFi, DAO, NFT, AA, L2, IPFS, ZK | 22 bab, 13 lab, mini-audit MiniVault, 20 soal |

Beranda menampilkan tujuh seri, 128 bab materi dan 85 lab. Ketik `/` untuk mencari seri atau bab. Di dalam seri, pencarian menjangkau isi materi. Tombol **Lanjut belajar** membuka bab yang belum selesai di seri terakhir yang kamu baca. Progres bab dan nilai kuis disimpan terpisah.

## Belajarku

Pilih **Tandai bab** untuk menyimpan penanda. Tombol **Tulis catatan** menyimpan tulisan secara otomatis di browser. **Atur teks** mengubah ukuran dan jarak baris materi di semua seri. Di beranda, buka **Belajarku** pada bagian Jalur belajar untuk melihat progres, skor kuis, penanda, dan catatan.

Data ini hanya tersedia di browser dan alamat situs yang sama. Menghapus data situs juga menghapus catatan dan progres. Hindari menyimpan kunci atau informasi rahasia di catatan.

## Menjalankan lokal

Gunakan Node.js 24 dan npm. Di akar repo jalankan langkah berikut.

```sh
npm ci
npm run dev
```

Buka alamat yang ditampilkan Astro, biasanya `http://localhost:4321/`. Gunakan alamat, protokol, dan port yang sama untuk membaca progres lama. Browser memisahkan `localStorage` per origin. Progres dari halaman yang dulu dibuka melalui `file://` tidak otomatis berpindah.

| Perintah | Fungsi |
| --- | --- |
| `npm run check` | Memeriksa tipe dan komponen Astro |
| `npm run build` | Menghasilkan delapan halaman statis di `dist/` |
| `npm run preview` | Menyajikan hasil build lokal |
| `npx playwright install chromium` | Memasang browser untuk pengujian pertama |
| `npm test` | Membangun situs dan menguji alur belajar di Chromium |

Untuk menguji versi offline dan kompresi, jalankan `npm run build` lalu `npm run preview:compressed`. Buka `http://127.0.0.1:4334/` dan pilih **Belajarku → Simpan semua seri untuk dibaca offline**. Tunggu konfirmasi sebelum memutus koneksi. Materi, kuis, dan simulasi lokal tersedia offline. Tautan luar tetap memerlukan koneksi. Browser dapat menghapus cache jika ruang simpan terbatas.

Service worker aktif setelah pengguna meminta unduhan pada versi build di HTTPS atau localhost. Tutup semua tab aplikasi setelah pembaruan diunduh agar versi baru aktif. Saat menguji build baru, mulai ulang server pratinjau. File Brotli `.br` dihasilkan berdampingan dengan file biasa. Hosting perlu mendukung negosiasi `Accept-Encoding` dan mengirim `Content-Encoding: br` untuk versi Brotli.

Untuk menjalankan tes lintas browser, pasang Chromium, Firefox, WebKit dan dependensi platform Playwright, lalu jalankan `npm run test:browsers`. Simulasi jaringan offline hanya diaktifkan di Chromium.

Untuk hosting di subfolder, sesuaikan `BASE_PATH` saat build. Contoh untuk GitHub Pages di Bash adalah `BASE_PATH=/web3-belajar/ npm run build`. Sajikan isi `dist/` di jalur tersebut.

## Struktur proyek

- Astro membangun beranda dan tujuh halaman seri dari `src/pages/`. URL seri dan ID bab lama tetap digunakan.
- Materi MDX di `src/content/<seri>/` divalidasi oleh `src/content.config.ts`. Metadata seri dan ambang lulus ada di `src/lib/series.json`.
- `src/lib/catalog.ts` mengurutkan bab dan menyusun data untuk navigasi, pencarian dan ringkasan progres.
- `src/components/QuizForm.tsx` adalah React Island. Bank soal di `src/quizzes/` memakai indeks jawaban mulai dari 0. Lab di `src/labs/` menggunakan JavaScript dan DOM browser.
- `src/lib/core.js` menangani tema, daftar isi, pencarian dan progres per seri. Beranda memakai TypeScript dan Nanostores untuk membaca progres lokal.
- Tailwind CSS mengatur utilitas komponen. Token warna, tipografi, tata letak dan gaya lab ada di `src/styles/`. Shiki mewarnai contoh kode saat build.
- Logo, ilustrasi dan font DM Sans beserta lisensinya ada di `public/assets/`.

## Menulis bab

Buat file seperti `src/content/fundamentals/contoh.mdx`. Nama file menjadi ID tautan dan kunci progres. Gunakan nilai `order` unik dalam seri dan sesuaikan urutan bab di sekitarnya.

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

Judul, nomor navigasi, jumlah bab, dan indeks pencarian diperbarui saat build. Isi `labs` sesuai jumlah lab pada bab. Untuk halaman pendamping, tambahkan `tracked: false`. Perbarui juga teks ringkasan dan peta belajar yang ditulis manual bila cakupan seri berubah.

## Catatan

- Lab memakai data simulasi dan Web Crypto API. Jangan memakai seed phrase atau dana sungguhan untuk latihan.
- Skill Antislop disimpan khusus proyek di `.codex/skills/` dan diatur lewat `AGENTS.md`.

## Lisensi

[MIT](LICENSE) © 2026 agungkrishna-code.
