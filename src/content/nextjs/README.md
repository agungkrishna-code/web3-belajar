# Jembatan: docs belajar frontend Web3

Docs web statis untuk tahap 5: Next.js, TypeScript, Wagmi, Viem, MetaMask, dan kontrak Solidity dari sisi antarmuka. Materi berbahasa Indonesia, berjalan lokal, dan tidak mengirim data ke mana pun.

Ini lanjutan dari [docs fondasi Web3](../docs/), [docs Solidity](../solidity/), dan [docs tooling](../tools/). Tahap berikutnya ada di [docs deploy ke Sepolia](../deploy/).

## Menjalankan

Jalankan `npm ci` dan `npm run dev` dari akar repo. Buka jalur `/nextjs/` pada alamat lokal yang tampil.


## Isi

- 17 bab materi: dari peran Next.js dan App Router sampai proyek MiniVault dApp.
- 12 lab interaktif: stack classifier, batas server/client, config builder, connect wallet, saldo, baca kontrak, kirim transaksi, signature, status transaksi, event feed, pesan error, dan checklist.
- Satu alur simulasi wallet yang dipakai bersama oleh panel atas dan lab: connect, ganti akun, ganti chain, deposit, signature, dan event.
- 20 soal uji kompetensi dengan penjelasan setiap jawaban.
- Pencarian materi, daftar isi per bab, mode terang dan gelap, progres per bab, navigasi mobile, dan toolbar mengambang (daftar isi, lanjut, ke atas).
- Contoh kode lengkap untuk config Wagmi, provider, connect, balance, read, write, receipt, signature, verifikasi server, dan event.

## Peta bab

| Bab | Topik |
| --- | --- |
| 01 | Next.js untuk Web3 |
| 02 | Menyiapkan proyek |
| 03 | Server dan client |
| 04 | Wagmi dan Viem |
| 05 | Chain dan transport |
| 06 | Connect wallet |
| 07 | Address dan balance |
| 08 | Baca kontrak |
| 09 | Kirim transaksi |
| 10 | Tanda tangan pesan |
| 11 | Status transaksi |
| 12 | Event blockchain |
| 13 | Error dan UX |
| 14 | Struktur proyek |
| 15 | Testing dan testnet |
| 16 | Keamanan frontend |
| 17 | Proyek MiniVault dApp |
| 18 | Uji kompetensi 20 soal |
| 19 | Glosarium dan cheatsheet |
| 20 | Sumber belajar |

## Delapan target

1. Connect wallet.
2. Menampilkan address.
3. Membaca saldo ETH.
4. Membaca data kontrak.
5. Mengirim transaksi.
6. Menandatangani pesan.
7. Membaca status transaksi.
8. Menampilkan event blockchain.

## Struktur file

- Materi ada di [src/content/nextjs/](./).
- [Logika lab](../../labs/nextjs/index.js) dan [bank soal](../../quizzes/nextjs.json) dimuat per seri.
- Lihat [panduan proyek](../../../README.md) untuk menambah bab atau menjalankan pengujian.


## Asumsi versi

- Contoh terpisah: Node.js 24 LTS, `create-next-app@16.5.3`, Next.js 16.5.3 App Router, React dan React DOM 19.3.1, TypeScript 6.0.3 dan ESLint CLI. [Catatan migrasi opsional TypeScript 7](https://nextjs.org/docs/app/api-reference/config/eslint#with-typescript-7).
- Wagmi 3.7.12, Viem 2.58.15 dan `@tanstack/react-query` 5.108.9. `useConnection()` membaca koneksi, `useConnectors()` menampilkan wallet EIP-6963. Tindakan wallet memakai `mutate` atau `mutateAsync`.
- Salin file sesuai urutan Bab 17. Route verifikasi latihan tidak membuat sesi SIWE.
- [MiniVault.sol](../../examples/MiniVault.sol) dipakai bersama seri tooling. Deploy memakai Foundry dan OpenZeppelin Contracts. Simpan alamat per jaringan di `.env.local` sesuai Bab 02 dan 15.
- Chain latihan: Sepolia (11155111) dan Anvil (31337).

Kalau kamu memakai versi lain, baca dokumentasi versi tersebut. Perubahan nama hook, opsi config, atau connector adalah sumber error yang paling sering.

## Catatan teknis

- Semua lab berjalan di browser dengan JavaScript biasa. Tidak ada wallet, RPC, atau transaksi sungguhan.
- Panel atas dan lab wallet berbagi akun simulasi. Saldo dan event terpisah per jaringan. Lab skenario dan checklist dapat dipakai tanpa koneksi.
- Lab signature memakai Web Crypto ECDSA P-256 untuk demonstrasi. Ethereum memakai secp256k1 dan Keccak-256; perbedaannya dijelaskan di dalam materi.
- Progres, checklist, dan skor tersimpan di perangkat. Checklist memakai `jembatan.checklist.v1`.
- Batas lulus ujian adalah 16 dari 20.
- Contoh kode tidak dijalankan di docs ini. Untuk menjalankannya, buat proyek Next.js sendiri dan ikuti Bab 02.

## Batas cakupan

Bab 09 mengenalkan batching EIP-5792 dan Bab 10 menjelaskan SIWE serta ERC-1271. Contoh MiniVault hanya mengirim satu deposit dan memeriksa tanda tangan teks latihan. Materi ini tidak mencakup layanan autentikasi produksi, paymaster atau indexer produksi.
