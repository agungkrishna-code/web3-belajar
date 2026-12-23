# Buku Besar: docs belajar Blockchain dan Web3

Materi tahap 2 minggu 3: sepuluh konsep fondasi Web3, perbandingan Web2 dan Web3, studi kasus wallet, dan uji kompetensi. Status upgrade Ethereum mengacu pada 23 Desember 2026.

Semua materi berbahasa Indonesia. Tidak ada akun, tidak ada wallet yang terhubung, dan tidak ada data lab yang dikirim ke server.

Kalau kamu belum terbiasa dengan JavaScript, TypeScript, async, dan Git, mulai dari [fondasi pemrograman](../fundamentals/) (tahap 1).

## Menjalankan

Jalankan `npm ci` dan `npm run dev` dari akar repo. Buka jalur `/docs/` pada alamat lokal yang tampil.


## Isi

- 12 bab: 10 konsep fondasi, Web2 dan Web3, serta studi kasus wallet. Uji kompetensi berisi 15 soal dengan batas lulus 12 jawaban benar.
- 10 lab interaktif: jaringan node, pasangan kunci, tanda tangan, hash, rantai blok, gas, konsensus (PoW dan PoS), RPC, L2, dan klasifikasi on-chain.
- Progres per bab dan skor terbaik uji kompetensi disimpan di `localStorage` perangkat.
- Pencarian materi, daftar isi per bab, mode terang dan gelap, serta navigasi mobile dan toolbar mengambang (daftar isi, lanjut, ke atas).
- Glosarium, cheatsheet satuan, dan daftar sumber resmi.

## Peta bab

| Bab | Topik |
| --- | --- |
| 01 | Apa itu blockchain |
| 02 | Distributed ledger dan decentralized network |
| 03 | Kunci, EOA, akun kontrak, dan pemulihan akses |
| 04 | Izin wallet, tanda tangan, ERC-4337, dan EIP-7702 |
| 05 | Hashing dan kriptografi |
| 06 | Transaksi, blok, dan receipt |
| 07 | Biaya gas, harga efektif, dan batas biaya |
| 08 | Konsensus dan finalitas |
| 09 | Node, RPC, dan penyedia wallet |
| 10 | Rollup, blob, ketersediaan data, dan upgrade Ethereum |
| 11 | Web2, Web3, stablecoin, dan tokenisasi aset |
| 12 | Studi kasus saldo Sepolia dan bukti pembayaran token |

## Struktur file

- Materi ada di [src/content/docs/](./).
- [Logika lab](../../labs/docs/index.js) dan [bank soal](../../quizzes/docs.json) dimuat per seri.
- Lihat [panduan proyek](../../../README.md) untuk menambah bab atau menjalankan pengujian.


## Catatan teknis

- Lab kunci memakai ECDSA P-256 dari Web Crypto API. Transaksi langsung EOA memakai secp256k1. Sejak Fusaka, kontrak Ethereum juga bisa memeriksa tanda tangan P-256.
- Lab rantai memakai SHA-256 dengan kesulitan dua atau tiga nol. Ini demonstrasi, bukan replika mainnet.
- Respons RPC di Lab 08 adalah simulasi dan diberi label. Tidak ada request jaringan yang dikirim.
- Lab biaya dan RPC memakai bilangan bulat `BigInt` untuk nilai wei. Tarif contoh dan saldo simulasi ditentukan secara lokal.
- Font tersedia di repo. Tautan ke sumber eksternal memerlukan koneksi internet.
- Progres hanya tersimpan di browser ini. Menghapus data situs akan menghapus progres.

## Sumber

Lihat [Sumber belajar](./sumber.mdx) untuk spesifikasi, pengumuman protokol, dan contoh dokumen penerbit. Pectra dan Fusaka sudah aktif di mainnet. Glamsterdam masih dalam tahap testnet pada tanggal acuan.

## Latihan wallet

Bab 12 berisi penyedia wallet simulasi untuk membaca saldo Sepolia dan membahas pemeriksaan pembayaran ERC-20. Contoh bisa dijalankan tanpa akun, ekstensi, atau aset.
