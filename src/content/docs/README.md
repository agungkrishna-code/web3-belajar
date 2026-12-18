# Buku Besar: docs belajar Blockchain dan Web3

Docs web statis untuk tahap 2 minggu 3: sepuluh konsep fondasi Web3, perbandingan Web2 dan Web3, studi kasus wallet, dan uji kompetensi.

Semua materi berbahasa Indonesia. Tidak ada akun, tidak ada wallet yang terhubung, dan tidak ada data lab yang dikirim ke server.

Kalau JavaScript, TypeScript, async, dan Git masih terasa longgar, mulai dari [docs fondasi pemrograman](../fundamentals/) (tahap 1).

## Menjalankan

Jalankan `npm ci` dan `npm run dev` dari akar repo. Buka jalur `/docs/` pada alamat lokal yang tampil.


## Isi

- 13 bab: 10 konsep fondasi, Web2 vs Web3, studi kasus wallet, dan uji kompetensi.
- 10 lab interaktif: hash, jaringan node, pasangan kunci, signature, rantai blok, gas, konsensus (PoW dan PoS), RPC, L2, dan klasifikasi on-chain.
- Progres per bab dan skor terbaik uji kompetensi disimpan di `localStorage` perangkat.
- Pencarian materi, daftar isi per bab, mode terang dan gelap, serta navigasi mobile dan toolbar mengambang (daftar isi, lanjut, ke atas).
- Glosarium, cheatsheet satuan, dan daftar sumber resmi.

## Peta bab

| Bab | Topik |
| --- | --- |
| 01 | Apa itu blockchain |
| 02 | Distributed ledger dan decentralized network |
| 03 | Public key dan private key |
| 04 | Wallet dan digital signature |
| 05 | Hashing dan kriptografi |
| 06 | Transaction dan block |
| 07 | Gas fee |
| 08 | Consensus mechanism |
| 09 | Node dan RPC |
| 10 | Layer 1 dan Layer 2 |
| 11 | Web2 dan Web3 |
| 12 | Studi kasus wallet di folder induk |
| 13 | Uji kompetensi 15 soal |

## Struktur file

- Materi ada di [src/content/docs/](./).
- [Logika lab](../../labs/docs.js) dan [bank soal](../../quizzes/docs.json) dimuat per seri.
- Lihat [panduan proyek](../../../README.md) untuk menambah bab atau menjalankan pengujian.


## Catatan teknis

- Lab kunci memakai ECDSA P-256 dari Web Crypto API karena itu yang tersedia di browser. Ethereum memakai secp256k1 dan Keccak-256. Perbedaannya dijelaskan di dalam materi.
- Lab rantai memakai SHA-256 dengan kesulitan dua atau tiga nol. Ini demonstrasi, bukan replika mainnet.
- Respons RPC di Lab 08 adalah simulasi dan diberi label. Tidak ada request jaringan yang dikirim.
- Font dimuat dari Google Fonts. Kalau offline, browser memakai font fallback sistem dan semua materi tetap terbaca.
- Progres hanya tersimpan di browser ini. Menghapus data situs akan menghapus progres.

## Sumber

Daftar lengkap ada di bagian "Sumber belajar" di dalam docs, termasuk ethereum.org, EIP-1559, EIP-191, EIP-712, EIP-4361, dokumentasi Solidity, dokumentasi MetaMask, L2BEAT, dan whitepaper Bitcoin.

## Menghubungkan ke proyek wallet

Bab 12 membahas studi kasus wallet, alur koneksi, dan pengiriman ETH. Contoh kode ada di materi.
