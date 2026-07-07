# Akun Demo FixMyRoad

Dokumen ini berisi akun bawaan yang dibuat oleh proses database seed untuk mencoba setiap peran di FixMyRoad.

## Halaman Login

Buka:

```text
http://localhost:5173/login
```

Jika Vite menggunakan port lain, sesuaikan portnya. Contoh:

```text
http://localhost:5174/login
```

## Password

Semua akun demo menggunakan password yang sama:

```text
Password123!
```

## Administrator

| Nama | Email | Password |
|---|---|---|
| Admin FixMyRoad | `admin@fixmyroad.id` | `Password123!` |

Setelah login, administrator diarahkan ke:

```text
/admin
```

Administrator dapat:

- Melihat seluruh laporan.
- Membuka analitik dan mengekspor CSV.
- Mengelola akun warga, petugas, dan administrator.
- Menetapkan wilayah kerja petugas.
- Mengelola data wilayah.
- Melihat audit aktivitas sistem.
- Mengubah status laporan, termasuk membuka kembali laporan selesai atau ditolak.

## Petugas

| Nama | Wilayah | Email | Password |
|---|---|---|---|
| Haerul Anwar | Praya | `haerul@pu-loteng.go.id` | `Password123!` |
| Baiq Nuraini | Pujut | `nuraini@pu-loteng.go.id` | `Password123!` |

Setelah login, petugas diarahkan ke:

```text
/officer
```

Petugas dapat:

- Melihat laporan sesuai wilayah tugas.
- Memverifikasi laporan.
- Mengubah laporan menjadi sedang diproses.
- Menolak laporan dengan alasan.
- Mengunggah foto hasil perbaikan.
- Menyelesaikan laporan setelah foto hasil tersedia.
- Melihat analitik wilayah tugas.

Gunakan **Haerul Anwar** untuk menguji laporan wilayah Praya dan **Baiq Nuraini** untuk laporan wilayah Pujut.

## Warga atau Pelapor

| Nama | Email | Password | Contoh Laporan |
|---|---|---|---|
| Sahrul | `sahrul@gmail.com` | `Password123!` | Laporan `#1001` dan `#1004` |
| Mariam | `mariam@gmail.com` | `Password123!` | Laporan `#1002` |
| Lalu Hendra | `hendra@gmail.com` | `Password123!` | Laporan `#1003` |

Setelah login, warga diarahkan ke:

```text
/dashboard
```

Warga dapat:

- Membuat laporan baru.
- Mengunggah maksimal tiga foto kondisi awal.
- Menentukan lokasi dan wilayah laporan.
- Melihat daftar laporan miliknya.
- Memantau riwayat perubahan status.
- Membandingkan foto sebelum dan sesudah penanganan.

## Skenario Pengujian Cepat

1. Login sebagai `sahrul@gmail.com`.
2. Buka laporan `#1001` atau buat laporan baru.
3. Keluar, lalu login sebagai `haerul@pu-loteng.go.id`.
4. Verifikasi dan proses laporan wilayah Praya.
5. Saat menyelesaikan laporan, unggah foto hasil perbaikan.
6. Login kembali sebagai Sahrul.
7. Buka detail laporan dan lihat perbandingan foto pelapor dengan foto petugas.

## Membuat Ulang Akun Demo

Jika akun belum tersedia, jalankan dari folder utama proyek:

```bash
npm run db:setup
```

Perintah tersebut menjalankan migration dan seed database.

> Akun di dokumen ini hanya untuk pengembangan atau demonstrasi. Jangan gunakan password demo pada lingkungan produksi.
