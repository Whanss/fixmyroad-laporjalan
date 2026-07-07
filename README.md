# FixMyRoad MVP

Platform web pelaporan kerusakan jalan dan fasilitas publik untuk warga dan
Dinas PU Kabupaten Lombok Tengah.

## Fitur yang Sudah Tersedia

- Peta publik berbasis Leaflet dan OpenStreetMap
- Daftar dan detail laporan
- Registrasi, login, refresh session, dan logout
- Form laporan dengan foto, GPS, kategori, severity, dan wilayah
- Kompresi foto di browser sebelum upload
- Dashboard laporan warga
- Dashboard laporan wilayah untuk petugas
- Perubahan status laporan dengan state machine
- Foto hasil perbaikan sebelum status selesai
- Riwayat status dan notifikasi dalam aplikasi
- Pembatasan akses berdasarkan role dan wilayah

## Teknologi

- Frontend: Vue 3, Vite, TypeScript, PrimeVue, Pinia, Leaflet
- Backend: Express, TypeScript, JWT, Multer, mysql2
- Database: MySQL 8+

## Menjalankan Proyek

### 1. Siapkan database

Jalankan MySQL melalui MySQL Server, XAMPP, atau Laragon. Setelah MySQL aktif,
buat database, semua tabel, dan data awal dengan satu perintah:

```powershell
npm run db:setup
```

Perintah migration yang tersedia:

```powershell
npm run db:migrate # membuat database dan menjalankan migration yang belum diterapkan
npm run db:seed    # memasukkan data awal kecamatan
npm run db:status  # melihat migration yang DONE atau TODO
```

Riwayat migration disimpan di tabel `schema_migrations`. Migration baru
ditambahkan sebagai file SQL berurutan di `backend/src/db/migrations`.

### 2. Siapkan environment

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Ganti `JWT_SECRET` dan `JWT_REFRESH_SECRET` di `backend/.env` dengan nilai acak
yang panjang sebelum aplikasi digunakan di luar komputer lokal.

### 3. Pasang dependensi

```powershell
npm install
```

### 4. Jalankan frontend dan backend

```powershell
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- Health check: `http://localhost:3001/api/health`

## Membuat Akun Petugas

Registrasi biasa selalu menghasilkan akun `reporter`. Setelah user terdaftar,
ubah role dan wilayahnya melalui MySQL:

```sql
UPDATE profiles
SET role = 'officer', region_id = 'reg-pry'
WHERE email = 'petugas@example.com';
```

Untuk admin:

```sql
UPDATE profiles
SET role = 'admin', region_id = NULL
WHERE email = 'admin@example.com';
```

## Akun Demo

Jalankan `npm run db:setup`, lalu gunakan password `Password123!` untuk semua
akun berikut:

| Role | Email | Wilayah |
|---|---|---|
| Admin | `admin@fixmyroad.id` | Semua wilayah |
| Officer | `haerul@pu-loteng.go.id` | Praya |
| Officer | `nuraini@pu-loteng.go.id` | Pujut |
| Reporter | `sahrul@gmail.com` | - |
| Reporter | `mariam@gmail.com` | - |
| Reporter | `hendra@gmail.com` | - |

Seed juga membuat empat laporan demo dengan status yang berbeda. Seed bersifat
idempotent dan tidak menimpa perubahan transaksi yang sudah dilakukan.

## Modul Backend

### Data master

- `GET /api/admin/users`
- `PATCH /api/admin/users/:id`
- `GET /api/admin/regions`
- `POST /api/admin/regions`
- `PATCH /api/admin/regions/:id`
- `DELETE /api/admin/regions/:id`
- `GET /api/admin/audit-logs`

### Data transaksi

- `POST /api/reports`
- `PATCH /api/reports/:id`
- `DELETE /api/reports/:id`
- `POST /api/reports/:id/upvote`
- `DELETE /api/reports/:id/upvote`
- `PATCH /api/reports/:id/officer-notes`
- `PATCH /api/reports/:id/status`
- `POST /api/reports/:id/photos`

### Laporan dan rekap

- `GET /api/analytics/summary`
- `GET /api/analytics/export.csv`

Endpoint analytics mendukung filter `regionId`, `dateFrom`, `dateTo`,
`category`, `severity`, dan `status`. Officer selalu dibatasi ke wilayah
tugasnya, sedangkan admin dapat melihat seluruh wilayah.

## Build Produksi

```powershell
npm run build
```

Hasil build berada di `frontend/dist` dan `backend/dist`.

## Batas MVP Saat Ini

- Reverse geocoding Nominatim belum diaktifkan; alamat diisi sebagai patokan.
- Upvote, ekspor CSV, dan panel manajemen admin belum tersedia di UI.
- Database dan upload foto masih menggunakan server lokal.
- Notifikasi sudah memiliki API, tetapi tampilan lonceng notifikasi belum dibuat.
