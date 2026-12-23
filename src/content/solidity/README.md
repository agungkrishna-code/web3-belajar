# Kontrak: docs belajar Solidity

Docs web statis untuk tahap 3: Solidity, EVM, lima proyek kontrak, standar token, OpenZeppelin, dan proses deploy. Materi berbahasa Indonesia, berjalan lokal, dan tidak mengirim data ke mana pun.

## Menjalankan

Jalankan `npm ci` dan `npm run dev` dari akar repo. Buka jalur `/solidity/` pada alamat lokal yang tampil.


## Isi

- 20 bab materi: dari akun kontrak dan EVM sampai testing dan deploy.
- 11 lab interaktif: satuan ETH, visibility, revert, todo, packing storage, akses dan event, penarikan ETH dan rollback, ERC-20, ERC-721, ERC-1155, dan alur todo lanjutan.
- 5 proyek kontrak lengkap: Counter, Todo List, Voting, Simple Wallet, Basic Token.
- Standar ERC-20, ERC-721, ERC-1155 dan vault ERC-4626, termasuk pembulatan share, custom error ERC-6093 dan contoh OpenZeppelin.
- 20 soal uji kompetensi dengan penjelasan setiap jawaban.
- Pencarian materi, daftar isi per bab, mode terang dan gelap, progres per bab, navigasi mobile, dan toolbar mengambang (daftar isi, lanjut, ke atas).

## Peta bab

| Bab | Topik |
| --- | --- |
| 01 | Kontrak dan EVM |
| 02 | Alat dan deploy pertama |
| 03 | Variabel dan tipe data |
| 04 | Fungsi, visibility, mutability |
| 05 | Alur kontrol dan error handling |
| 06 | Mapping dan struct |
| 07 | Storage, memory, calldata |
| 08 | Modifier, event, inheritance |
| 09 | Payable dan ETH |
| 10 | Keamanan kontrak |
| 11 | Proyek Counter |
| 12 | Proyek Todo List |
| 13 | Proyek Voting |
| 14 | Proyek Simple Wallet |
| 15 | Proyek Basic Token |
| 16 | ERC-20 dan vault ERC-4626 |
| 17 | ERC-721 |
| 18 | ERC-1155 |
| 19 | OpenZeppelin |
| 20 | Testing, deploy dan migrasi compiler ke 0.9.0 |
| 21 | Uji kompetensi 20 soal |
| 22 | Glosarium dan cheatsheet |
| 23 | Sumber belajar |

## Struktur file

- Materi ada di [src/content/solidity/](./).
- [Logika lab](../../labs/solidity/index.js) dan [bank soal](../../quizzes/solidity.json) dimuat per seri.
- Lihat [panduan proyek](../../../README.md) untuk menambah bab atau menjalankan pengujian.


## Asumsi versi

- Kode memakai `pragma solidity ^0.8.39;`. Konfigurasi proyek mengunci `solc = "0.8.39"`, `evm_version = "prague"` dan optimizer aktif dengan 200 runs.
- OpenZeppelin Contracts 5.6.1 memakai `_update` untuk ERC-20/ERC-721 dan alamat awal untuk `Ownable`. `ReentrancyGuardTransient` memerlukan dukungan EIP-1153.
- Contoh frontend memakai ethers v6 (`BrowserProvider`, `parseUnits`).
- Contoh test dan deploy memakai Foundry 1.7.1 dan forge-std 1.18.0.

Solidity 0.9.0 berada di luar rentang pragma proyek dan impor OpenZeppelin di sini. Bab 20 merujuk [panduan migrasi resmi](https://docs.soliditylang.org/en/v0.9.0/090-breaking-changes.html) untuk percobaan pada cabang terpisah.

## Catatan teknis

- Lab berjalan sepenuhnya di browser dengan JavaScript biasa. Tidak ada EVM, wallet, RPC, atau deploy sungguhan.
- Angka gas di cheatsheet adalah perkiraan untuk intuisi, bukan estimasi biaya final.
- Lab penarikan menghitung wei dengan `BigInt` dan membandingkan saldo saat penerima menerima atau menolak ETH.
- Progres dan skor tersimpan di `localStorage` perangkat. Menghapus data situs akan menghapus progres.
- Setelah mengunduh materi, pembaca bisa memakai lab dan kuis offline. Tautan rujukan, unduhan awal alat, dan transaksi Sepolia memerlukan internet.

## Batas cakupan

Docs ini tidak membahas assembly, implementasi proxy dari nol, formal verification, atau ekonomi protokol secara mendalam. Untuk produksi, lanjutkan dengan audit, Foundry invariant test, dan review independen. Jangan deploy kontrak latihan ke mainnet dengan dana nyata.
