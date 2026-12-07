# 📚 Pinjam Buku untuk Santri

Sistem perpustakaan **Bagian Pendidikan Literasi ISWA 2027–2028** (sebelumnya bernama KING PERPUS).
Aplikasi web satu halaman (PWA) untuk mencatat peminjaman buku, memantau denda,
mengelola anggota, dan presensi penjaga perpustakaan.

🔗 **Buka aplikasi:** https://iisawaitsdn2-afk.github.io/KING-PERPUS/

## ✨ Fitur

- **Dashboard**: peminjaman terakhir, aturan pinjam, dan profil bagian.
- **Catat peminjaman**: tanggal, peminjam, judul buku, dan status kembali.
- **Denda otomatis**: 7 hari masa pinjam, denda Rp1.000 per hari keterlambatan.
- **Koleksi buku**: judul, penulis, dan kategori.
- **Data anggota**: tambah satu per satu atau impor banyak sekaligus.
- **Rekap bulanan**: grafik peminjaman dan denda per bulan, per kategori, dan peminjam terbanyak.
- **Rekap periode** (menu Admin → *Rekap Periode*): mingguan, bulanan, dan tahunan, bisa disaring Putra / Putri. Isinya peminjam terbanyak, genre yang sering dibaca, buku favorit santri, serta angkatan (kelas) yang paling sering dan paling jarang meminjam.
- **Gender Putra / Putri**: peminjaman dan anggota dicatat per gender, dan masuk ke tab Google Sheets yang terpisah.
- **Cara pasang aplikasi**: panduan Windows, Linux, macOS, Android, dan iPhone, lengkap dengan tempat video tutorial.
- **Intro**: pengenalan aplikasi lebih dulu, lalu halaman "Dibuat oleh" yang menampilkan tim Bagian Literasi.
- **Presensi penjaga**: absen masuk dan pulang.
- **Unduh rekap PDF**.
- **Mode terang / gelap** otomatis mengikuti perangkat.
- **PWA**: bisa dipasang di layar utama HP dan berjalan offline.

## 👥 Peran

| Peran | Fungsi |
|---|---|
| **Peserta** | Mencatat peminjaman dan melihat denda |
| **Admin** | Rekap bulanan, kelola akun peserta, buku, dan PIN |
| **Presensi** | Absen masuk dan pulang penjaga perpustakaan |

Peserta dan admin masuk memakai **PIN**.

## 📱 Cara Pakai

1. Buka link aplikasi di atas lewat browser.
2. Pilih peran: **Peserta**, **Admin**, atau **Presensi**.
3. Masukkan PIN bila diminta.
4. Untuk **memasang di HP**:
   - Android (Chrome): menu ⋮ → *Tambahkan ke layar utama*
   - iPhone (Safari): tombol Bagikan → *Tambah ke Layar Utama*

### Impor anggota sekaligus

Di menu Admin, isi satu baris satu anggota dengan format:

```
Nama Lengkap, Kelas
```

## 🗄️ Penyimpanan Data

Data disimpan di browser (`localStorage`). Agar data tersimpan permanen dan bisa
dipakai bersama, sambungkan ke **Google Sheets**:

1. Buat Google Sheet baru.
2. Buka **Extensions → Apps Script**, lalu tempel kode `Code.gs`.
3. Pilih **Deploy → New deployment → Web app**, akses: *Anyone*.
4. Salin URL berakhiran `/exec`.
5. Di aplikasi (menu Admin → *Koneksi Google Sheets*), tempel URL lalu klik
   **Simpan & sambungkan**. Gunakan **Muat dari Sheets** untuk menarik data.

## 🛠️ Teknologi

HTML, CSS, dan JavaScript murni dalam satu file (`index.html`), tanpa framework.
Dilengkapi `manifest.webmanifest` dan `sw.js` (service worker) untuk PWA.

## 📁 Struktur Repo

| File | Keterangan |
|---|---|
| `index.html` | Aplikasi utama |
| `fitur.js` | Fitur tambahan: gender, rekap periode, cara pasang, intro pembuat |
| `Code.gs` | Google Apps Script untuk Google Sheets (tab Putra, Putri, dan Rekap) |
| `sw.js` | Service worker (offline) |
| `manifest.webmanifest` | Konfigurasi PWA |
| `sitemap.xml` | Peta situs untuk Google |
| `google69a58b1c5bdf997d.html` | Verifikasi Google Search Console |
| `*.png`, `favicon.ico` | Ikon aplikasi dan ikon tab / hasil pencarian |

## 🚀 Deploy

Dihosting di **GitHub Pages**: *Settings → Pages → Branch `main` / root*.

## 📄 Lisensi

Dibuat untuk keperluan internal Bagian Pendidikan Literasi ISWA.
