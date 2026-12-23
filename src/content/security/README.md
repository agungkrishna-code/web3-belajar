# Benteng: keamanan smart contract

Seri ketujuh Buku Besar memuat 22 bab, 13 lab lokal, 20 soal, glosarium, dan rujukan resmi. Batas lulus kuis 16 dari 20. Buka `/security/` di aplikasi Buku Besar. Materi yang sudah disimpan untuk penggunaan luring tidak memerlukan dompet, RPC, atau dana. Rujukan eksternal memerlukan internet.

## Alur belajar

| Bab | Fokus | Lab |
| --- | --- | --- |
| 01 sampai 03 | Fungsi, model ancaman, dan pemanggil langsung | 01: prioritas pemeriksaan |
| 04 sampai 06 | Reentrancy, kontrol akses, dan pembulatan | 02: hasil penarikan, 03: matriks akses, 04: batas integer dan share |
| 07 sampai 10 | Oracle, batas pertukaran, pelunasan, dan izin dompet | 05: usia harga, 06: hasil minimum, 07: dana pelunasan, 08: tinjauan permit |
| 11 sampai 14 | Dependensi, pengujian, OWASP, dan respons insiden | 09: urutan CEI, 10: invariant, 11: kategori kontrol, 12: keputusan insiden |
| 15 sampai 21 | DeFi, DAO, NFT, smart account, Layer 2, IPFS, dan bukti ZK | Latihan perhitungan dan keputusan di dalam bab |
| 22 | Bukti kesiapan MiniVault | 13: laporan mandiri untuk satu revisi |

## Acuan

- [MiniVault.sol](../../examples/MiniVault.sol) adalah sumber yang sama dengan [proyek akhir Tools](../tools/proyek-akhir.mdx). Gunakan Solidity `0.8.39`, target EVM `prague`, dan OpenZeppelin Contracts `5.6.1`.
- MiniVault mencatat setoran ETH. Share, pinjaman, oracle, dan permit dibahas sebagai contoh protokol terpisah.
- [Persyaratan OWASP](./owasp.mdx) menghubungkan kontrol SCSVS dengan Smart Contract Top 10 edisi 2026. Contoh persyaratan merupakan bahan latihan.
- [Lab](../../labs/security/index.js) menjalankan simulasi JavaScript. Tidak ada eksekusi EVM atau penandatanganan. [Kuis](../../quizzes/security.json) menggunakan indeks jawaban mulai dari nol.
- Progres dan skor tetap menggunakan `benteng.progress.v1` dan `benteng.quiz.v1`. Daftar bukti memakai `benteng.gate.v2` agar pilihan dari daftar lama tidak dianggap bukti untuk persyaratan baru.

Laporan akhir hanya merangkum data yang dimasukkan pembaca. Pemeriksaan revisi, pengujian kontrak, dan tinjauan independen membutuhkan bukti terpisah. Gunakan proyek ini untuk latihan lokal.
