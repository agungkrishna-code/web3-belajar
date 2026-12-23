# Buku Besar

Buku teknik interaktif untuk pembaca Indonesia yang baru mulai belajar Web3. Di beranda, pembaca bisa memulai seri pertama, melanjutkan bab, atau mencari topik. Di halaman seri, pembaca bisa membaca dan mencoba konsep di lab yang berdekatan.

## Arah visual

Pengaturan Antislop untuk desain ini adalah **Energy 2, Rhythm 2, Motion 1**. Huruf DM Sans dan aksen kobalt menyatukan sampul, indeks, dan halaman materi. Bidang isometrik pada sampul menghubungkan Ethereum, kode, kontrak, dan keamanan. Setelah pembaca memilih seri, ruang ilustrasi dipakai untuk latihan atau fakta teknis yang relevan.

Komponen bersama memakai token warna di [foundation.css](src/styles/base/foundation.css). [base.css](src/styles/base.css) menentukan urutan gaya dasar. Beranda memakai `home.css`. Setiap seri memuat satu berkas gaya lab, lalu `reader.css`. Jika beberapa seri memakai pola yang sama, letakkan gayanya di [styles/labs/](src/styles/labs/) dan impor dari seri yang memerlukannya.

## Pemeriksaan setelah modernisasi kode

Pada 23 Desember 2026, tampilan awal beranda dan tujuh seri dibandingkan dengan build lokal sebelum refaktor. Pengujian ini mempertahankan warna, hierarki, ukuran huruf, dan ilustrasi edisi 2026.2.

| Pemeriksaan | Hasil | Bukti |
| --- | --- | --- |
| R-03, R-34, R-35 | PASS | 32 tangkapan layar Chromium identik pada 360 × 800 dan 1440 × 900 piksel, masing-masing dalam tema terang dan gelap. Perbandingan ini mencakup area awal layar. |
| R-26, R-32, R-39 | PASS | [Tes navigasi](tests/navigation.spec.ts) memeriksa fokus setelah memilih hasil pencarian, menutup menu dengan Escape, dan menyalin saat izin clipboard ditolak. |
| R-27, C-4 | PASS | [Tes penyimpanan](tests/storage.spec.ts) membuka kembali draf ketika penyimpanan gagal. [Tes offline](tests/offline.spec.ts) memulihkan berkas yang hilang dan memeriksa pergantian versi setelah tab lama ditutup. |
| R-40 | PASS | [Tes pembelajaran](tests/learning.spec.ts) memeriksa bahwa halaman seri menunda lab sampai pembaca berinteraksi. Tautan langsung ke bab memuat lab sejak awal. |

## Laporan pemeriksaan Antislop

Pemeriksaan ini mencakup antarmuka baru dan alur utama dalam Chromium headless. Status PASS menyatakan hasil pemeriksaan yang tercantum di tiap baris. Pengujian ini tidak mencakup semua kombinasi input lab, perangkat fisik, semua browser, atau sertifikasi WCAG.

### Fungsi dan akses

| Aturan | Hasil | Bukti |
| --- | --- | --- |
| R-02 | PASS | Pengantar seri memakai tugas konkret seperti menjumlahkan ETH dan memeriksa hash. Teks baru memakai kalimat langsung tanpa tanda pisah panjang. |
| R-03 | PASS | Tidak ada halaman yang melebar keluar jendela pada 320, 360, 390, 600, 720, 768, 820, 981, 1241, dan 1440 piksel dalam dua tema. Kode panjang bisa digulir dalam bloknya. |
| R-17 | PASS | Jumlah bab terlacak per seri adalah 17, 12, 20, 20, 17, 20, dan 22. Jumlah lab di halaman seri adalah 85. |
| R-18 | PASS | Tidak ada testimoni atau profil buatan di beranda. |
| R-23 | PASS | Pemilik memilih logo buku, blok isometrik, kobalt, tombol mulai atau lanjut, dan daftar seri berurutan. |
| R-24 | PASS | Tiga tujuan navigasi beranda tersedia. Ketujuh tautan seri membuka halaman masing-masing. |
| R-25 | PASS | Pemeriksaan warna teks pada latar solid di kedua tema dengan panel rincian terbuka menghasilkan rasio minimum 5,11 banding 1 untuk pasangan yang diukur. |
| R-26 | PASS | Diuji tombol mulai, lanjut, tema, menu, pencarian, navigasi cepat, penanda 128 bab, 252 tombol lab yang aktif saat dimuat, dan pengiriman tujuh kuis. |
| R-27 | PASS | Pencarian tanpa kecocokan menampilkan istilah dan saran. Indeks lokal tersedia tanpa permintaan API. Beranda menyediakan tautan mulai saat belum ada progres. |
| R-28 | PASS | Panduan menjawab pertanyaan tentang prasyarat, wallet, progres dan penggunaan lokal. |
| R-32 | PASS | Tombol garis miring memfokuskan pencarian. Panah bawah, Enter dan Escape diuji. Tab bisa keluar dari bilah samping desktop. |
| R-33 | PASS | HTML, CSS dan JS memuat implementasi langsung. Skrip katalog hanya membaca HTML dan menghasilkan data judul dan ID. |
| R-34 | PASS | Pilihan gelap bertahan ketika berpindah dari beranda ke seri. Kedua tema diuji di delapan halaman. |
| R-35 | PASS | Chromium membuka beranda dan semua seri melalui HTTP lokal. Uji berkas langsung juga membuka seri pertama. Semua berkas JavaScript lolos pemeriksaan sintaks Node. |
| R-36 | PASS | Tidak ada klaim kinerja, jaminan keamanan atau angka pengguna baru. |
| R-37 | PASS | Arah buku teknik dan intensitas visual ditetapkan sebelum implementasi. |
| R-38 | PASS | Indeks mengambil judul dari HTML. Beranda membaca progres per seri dari penyimpanan browser. Sesi uji mencapai 128 dari 128 dan menampilkan 100%. |
| R-39 | PASS | Elemen utama memakai tautan, tombol, label dan progress bawaan. Ikon tema dan menu memiliki nama aksesibel. Ada fokus terlihat, skip link dan aturan pengurangan gerak. |
| R-40 | PASS | Logo dan ilustrasi memiliki dimensi. Ilustrasi sampul berprioritas tinggi. Font dilayani dari repo dan skrip interaksi ditunda sampai HTML terbaca. |

### Alasan pemilihan tampilan

| Aturan | Hasil | Tujuan |
| --- | --- | --- |
| R-01 | PASS | Peralihan latar tipis menghubungkan kertas putih dengan bidang gambar teknik. |
| R-04 | PASS | Ikon buku, tabung dan papan soal membedakan tiga hitungan di baris seri. |
| R-06 | PASS | DM Sans membedakan bobot judul dan isi. Huruf monospace menyelaraskan nomor seri dan potongan kode. |
| R-07 | PASS | Garis bantu hanya ada pada ilustrasi untuk memperlihatkan arah sumbu isometrik. |
| R-08 | PASS | Panah menunjukkan tindakan berpindah ke seri atau kembali ke atas. |
| R-09 | PASS | Judul sampul langsung menyebut topik tanpa lencana tambahan. |
| R-10 | PASS | Latar navigasi solid menjaga teks terbaca saat menggulir. |
| R-12 | PASS | Bayangan membedakan menu dan hasil pencarian yang muncul di atas konten. |
| R-13 | PASS | Pilihan aktif ditandai garis atau bidang warna, tanpa efek cahaya. |
| R-14 | PASS | Struktur tujuh baris yang berulang memudahkan perbandingan jumlah bab, lab, dan soal. |
| R-19 | PASS | Perubahan warna dan gerak panah pendek memberi umpan balik saat interaksi. Tidak ada gerak berulang di sampul. |
| R-22 | PASS | Gambar SVG memuat simbol Ethereum di atas blok yang terhubung ke kode dan perisai keamanan. |

### Identitas dan ritme

| Pemeriksaan | Hasil | Bukti |
| --- | --- | --- |
| Intensitas | PASS | Energy 2, Rhythm 2, Motion 1. |
| Konsistensi | PASS | Sampul bergambar diikuti katalog padat dan halaman bacaan yang tenang. |
| Fokus | PASS | Beranda menonjolkan tindakan memulai atau melanjutkan. Halaman seri menonjolkan topik dan latihan. |
| Ruang | PASS | Ruang antarbagian memisahkan sampul, daftar dan panduan. Garis tipis memisahkan seri. |
| Aksen | PASS | Kobalt menandai Web3, tindakan utama, progres dan navigasi aktif. |
| Motif | PASS | Bentuk lipatan pada logo buku mengikuti sudut blok pada sampul. |
| Arahan | PASS | Susunan beranda dan visual mengikuti pilihan pengguna sebelum pembuatan aset. |

### Kualitas penyelesaian

| Aturan | Hasil | Bukti |
| --- | --- | --- |
| C-1 | PASS | Warna, hierarki judul dan bentuk ikon memiliki peran yang tercatat di atas. |
| C-2 | PASS | Sesi uji menandai bab pertama selesai, kembali ke beranda, lalu membuka bab kedua melalui Lanjut belajar. |
| C-3 | PASS | Daftar seri dan panduan melayani dua kebutuhan pembaca, memilih materi dan memahami cara belajar. |
| C-4 | PASS | Menu HP dapat dibuka dan ditutup. Pencarian melebar saat difokuskan pada layar kecil. Progres tetap ada saat memuat ulang. |
| C-5 | PASS | Angka di katalog sesuai dengan isi dan penanda bab yang diuji. |
| R-05 | PASS | Daftar seri memakai baris berurutan, panduan memakai bagian yang bisa dibuka dan ditutup. |
| R-11 | PASS | Radius kontrol 8 piksel dan bingkai katalog 14 piksel membedakan fungsi masing-masing. |
| R-15 | PASS | Mulai belajar, Lanjut belajar, dan Lihat kurikulum menyebut tujuan tindakan. |
| R-16 | PASS | Deskripsi seri menyebut alat dan tugas spesifik seperti Foundry, Wagmi dan audit MiniVault. |
| R-20 | PASS | Sampul memperlihatkan hubungan antara kode, jaringan Ethereum dan keamanan yang diajarkan di dalam seri. |
| R-21 | PASS | Tema mengikuti preferensi perangkat atau pilihan yang tersimpan. |
| R-29 | PASS | Kertas, tinta dan kobalt menjadi dasar. Warna peringatan dipakai untuk informasi risiko dan kesalahan. |
| R-30 | PASS | Komposisi blok dan logo buku dibuat khusus untuk kurikulum ini. |
| R-31 | PASS | Alasan visual dicatat di bagian pilihan tampilan agar bisa diterapkan saat penambahan seri. |
