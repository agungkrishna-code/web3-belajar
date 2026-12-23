# Perkakas: docs belajar tooling smart contract

Materi tahap 4 membahas pengujian smart contract. Lab dan kuis berbahasa Indonesia berjalan di browser tanpa RPC atau dompet. Instalasi awal, Remix web, GitHub Actions, fork dan Sepolia memerlukan internet.

Ini lanjutan dari [docs fondasi Web3](../docs/) dan [docs Solidity](../solidity/).

## Menjalankan

Jalankan `npm ci` dan `npm run dev` dari akar repo. Buka jalur `/tools/` pada alamat lokal yang tampil.


## Isi

- 20 bab materi: toolchain, instalasi Foundry, struktur proyek, compile, Remix, OpenZeppelin, unit test, cheatcode, test kuat, fuzz, invariant, coverage, CI, Anvil, script, deploy testnet, Cast, fork test, debugging, dan proyek akhir.
- 13 lab interaktif: pipeline, config builder, triase error, Remix VM, komposisi OpenZeppelin, test runner, cheatcode, fuzz, invariant, Anvil, deploy dan resume, Cast, serta trace inspector.
- Proyek MiniVault lengkap: kontrak, unit test, fuzz test, invariant test, handler, script deploy, dan checklist.
- 20 soal uji kompetensi dengan penjelasan setiap jawaban.
- Pencarian materi, daftar isi per bab, mode terang dan gelap, progres per bab, navigasi mobile, dan toolbar mengambang (daftar isi, lanjut, ke atas).

## Peta bab

| Bab | Topik |
| --- | --- |
| 01 | Toolchain kontrak |
| 02 | Memasang Foundry |
| 03 | Anatomi proyek dan foundry.toml |
| 04 | Compile dan membaca error |
| 05 | Remix IDE |
| 06 | OpenZeppelin |
| 07 | Unit test pertama |
| 08 | Cheatcode dan skenario |
| 09 | Test yang kuat |
| 10 | Fuzz testing |
| 11 | Invariant testing |
| 12 | Coverage, gas, lint, dan mutasi |
| 13 | CI dan disiplin tim |
| 14 | Anvil |
| 15 | Forge script |
| 16 | Deploy testnet dan verifikasi |
| 17 | Cast CLI |
| 18 | Fork testing |
| 19 | Debugging transaksi |
| 20 | Proyek MiniVault |
| 21 | Uji kompetensi 20 soal |
| 22 | Glosarium dan cheatsheet |
| 23 | Sumber belajar |

## Struktur file

- Materi ada di [src/content/tools/](./).
- [Logika lab](../../labs/tools/index.js) dan [bank soal](../../quizzes/tools.json) dimuat per seri.
- Lihat [panduan proyek](../../../README.md) untuk menambah bab atau menjalankan pengujian.


## Asumsi versi

- Foundry `v1.7.1` dan forge-std `v1.18.0`. Cocokkan versi Forge di terminal dan CI.
- `pragma solidity ^0.8.39`, `solc = "0.8.39"`, `evm_version = "prague"`, optimizer aktif dengan 200 runs.
- OpenZeppelin Contracts `v5.6.1`. Bab 20 mengambil kode [MiniVault](../../examples/MiniVault.sol) langsung dari sumber lokal.
- Remix IDE versi web saat docs ini ditulis. Nama menu dan environment bisa berubah.
- Etherscan API v2 untuk verifikasi, dengan opsi Sourcify tanpa API key.

Kalau kamu memakai versi lain, baca dokumentasi versi tersebut. Perbedaan constructor, hook, dan flag CLI adalah sumber error yang paling sering.

## Catatan teknis

- Semua lab berjalan di browser dengan JavaScript biasa. Tidak ada EVM, wallet, RPC, atau deploy sungguhan.
- Angka blok, hash, gas, dan alamat di lab adalah ilustrasi, bukan output jaringan nyata.
- Perintah di docs ini dijalankan pada terminal. Di Windows, Foundryup membutuhkan Git Bash atau WSL.
- Progres dan skor tersimpan di `localStorage` perangkat. Menghapus data situs akan menghapus progres.
- Proyek latihan memakai Git dan Bash. Bab 07 mengganti kontrak dan test Counter bawaan secara berpasangan. Bab 11 menyimpan handler untuk Bab 20 di `test/handlers/VaultHandler.sol`.
- Batas lulus ujian adalah 16 dari 20.

## Batas cakupan

Docs ini tidak membahas audit formal, formal verification, MEV, upgrade proxy dari nol, atau operasi validator. Fuzz dan invariant test menambah kepercayaan, bukan menggantikan review manusia. Jangan deploy kontrak latihan ke mainnet dengan dana nyata.
