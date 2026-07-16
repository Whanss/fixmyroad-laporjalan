# 🛣️ FixMyRoad — Sistem Pelaporan & Manajemen Kerusakan Infrastruktur Jalan

> Aplikasi web terintegrasi untuk pelaporan dan penanganan kerusakan infrastruktur jalan oleh masyarakat dan Dinas Perhubungan Kabupaten Lombok Tengah, Nusa Tenggara Barat.

---

## 📋 Deskripsi Singkat

**FixMyRoad** adalah platform berbasis web yang memungkinkan masyarakat melaporkan kerusakan infrastruktur jalan (traffic light rusak, rambu hilang, lampu PJU mati, marka jalan pudar, dll.) secara cepat dan akurat menggunakan foto bukti serta koordinat GPS. Laporan kemudian diverifikasi dan ditangani oleh petugas Dinas Perhubungan melalui alur kerja terstruktur (*Finite State Machine*) hingga proses perbaikan selesai.

Aplikasi ini dibangun menggunakan **Vue.JS** (Frontend) dan **Express.JS** (Backend) dengan database **MySQL**.

---

## ✨ Fitur Utama

### 🔐 Autentikasi & Otorisasi
- Registrasi, Login, Logout dengan JSON Web Token (JWT) dual-token
- Lupa Password & Reset Password via email
- Role-Based Access Control (RBAC): **Reporter**, **Officer**, **Admin**
- Navigation Guards & API Middleware proteksi

### 📊 CRUD Data Master (Admin)
- Manajemen Data Wilayah/Kecamatan (Create, Read, Update, Delete)
- Manajemen Data Pengguna (lihat, ubah role, suspend akun)

### 📝 CRUD Transaksi Laporan
- Buat laporan baru dengan foto bukti (maks. 3 foto, kompresi otomatis)
- Penentuan lokasi via klik peta OpenStreetMap atau deteksi GPS
- Reverse geocoding otomatis (Nominatim) untuk pengisian alamat
- Edit & hapus laporan (hanya status "menunggu")
- Upvote dan komentar pada laporan

### 🔄 Alur Penanganan (Officer)
- Verifikasi → Proses → Selesai (dengan foto bukti perbaikan)
- Penolakan dengan alasan di setiap tahap
- Admin dapat membuka ulang laporan yang ditolak/selesai

### 📈 Penyajian Laporan & Analitik
- Peta interaktif persebaran kerusakan (publik, tanpa login)
- Dashboard statistik dengan grafik (Chart.js)
- Export data laporan ke format **CSV**
- Export data laporan ke format **PDF** (jsPDF)
- Filter berdasarkan wilayah, kategori, status, tingkat kerusakan, dan rentang tanggal

### 🔔 Fitur Tambahan
- Sistem notifikasi otomatis (perubahan status, laporan baru)
- Log audit aktivitas sistem
- Profil pengguna dengan upload avatar
- Desain responsif (desktop, tablet, mobile)

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi | Versi |
|---|---|---|
| Frontend Framework | Vue.js (Composition API) | 3.5 |
| Build Tool | Vite | 8.0 |
| State Management | Pinia | 3.0 |
| UI Components | PrimeVue | 4.5 |
| CSS Framework | Tailwind CSS | 4.3 |
| Peta Interaktif | Leaflet.js + Vue Leaflet | 1.9 |
| Grafik | Chart.js | 4.5 |
| Ikon | Lucide Vue Next | 0.468 |
| HTTP Client | Axios | 1.13 |
| Export PDF | jsPDF + jspdf-autotable | 4.2 |
| Backend Framework | Express.js | 5.2 |
| Bahasa | TypeScript | 5.9 / 6.0 |
| Database | MySQL | 8+ |
| Autentikasi | JSON Web Token (jsonwebtoken) | 9.0 |
| Hash Password | bcryptjs | 3.0 |
| Upload File | Multer | 2.0 |
| Validasi | express-validator | 7.3 |
| Email | Nodemailer | 9.0 |
| Keamanan | Helmet, CORS, express-rate-limit | - |

---

## 💻 Persyaratan Sistem

### Perangkat Keras
- Komputer / Laptop dengan RAM minimal 4 GB
- Koneksi internet (untuk tile peta OpenStreetMap)

### Perangkat Lunak
- **Node.js** versi 20 atau lebih baru
- **npm** versi 10 atau lebih baru
- **MySQL** versi 8 atau lebih baru (bisa melalui XAMPP, Laragon, atau MySQL Server)
- **Browser modern** (Chrome 100+, Firefox 100+, Edge 100+)
- **Git** (untuk clone repository)

---

## 🚀 Langkah Instalasi & Cara Menjalankan

### 1. Clone Repository

```bash
git clone https://github.com/[username]/fixmyroad.git
cd fixmyroad
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi Environment

```bash
# Salin file environment
cp backend/.env.example backend/.env
```

Edit file `backend/.env` dan sesuaikan konfigurasi database:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=fixmyroad

JWT_SECRET=ganti-dengan-string-acak-yang-panjang
JWT_REFRESH_SECRET=ganti-dengan-string-acak-lain-yang-panjang
```

### 4. Setup Database (Migrasi + Seed Data)

Pastikan MySQL sudah berjalan, lalu jalankan:

```bash
npm run db:setup
```

Perintah ini akan:
- Membuat database `fixmyroad` (jika belum ada)
- Menjalankan seluruh file migrasi (membuat 9 tabel)
- Memasukkan data seed: 11 kecamatan, 6 akun demo, dan 4 laporan contoh

### 5. Jalankan Aplikasi

```bash
npm run dev
```

Aplikasi akan berjalan pada:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **Health Check:** http://localhost:3001/api/health

---

## 👤 Akun Demo

Setelah menjalankan `npm run db:setup`, gunakan akun berikut untuk mencoba seluruh fitur:

| No | Peran | Nama | Email | Password |
|---|---|---|---|---|
| 1 | **Admin** | Admin FixMyRoad | `admin@fixmyroad.id` | `Password123!` |
| 2 | **Officer** | Haerul Anwar | `haerul@pu-loteng.go.id` | `Password123!` |
| 3 | **Officer** | Baiq Nuraini | `nuraini@pu-loteng.go.id` | `Password123!` |
| 4 | **Reporter** | Sahrul | `sahrul@gmail.com` | `Password123!` |
| 5 | **Reporter** | Mariam | `mariam@gmail.com` | `Password123!` |
| 6 | **Reporter** | Lalu Hendra | `hendra@gmail.com` | `Password123!` |

> **Catatan:** Registrasi melalui halaman web selalu menghasilkan akun dengan role `reporter`. Untuk mengubah role menjadi `officer` atau `admin`, gunakan fitur Manajemen Pengguna di halaman Admin.

---

## 🗄️ Struktur Database

Aplikasi menggunakan **9 tabel** dalam database MySQL:

```
┌─────────────────────────┐     ┌─────────────────────────┐
│        regions           │     │        profiles          │
│─────────────────────────│     │─────────────────────────│
│ id (PK, UUID)            │◄───┤ region_id (FK)           │
│ name                     │     │ id (PK, UUID)            │
│ province                 │     │ full_name                │
│ code (UNIQUE)            │     │ email (UNIQUE)           │
│ created_at               │     │ password (bcrypt hash)   │
└─────────────────────────┘     │ role (reporter/officer/  │
         │                       │       admin)             │
         │                       │ is_suspended             │
         ▼                       └──────────┬──────────────┘
┌─────────────────────────┐                 │
│        reports           │◄───────────────┘
│─────────────────────────│
│ id (PK, AUTO_INCREMENT)  │
│ reporter_id (FK)         │──────┐
│ title                    │      │
│ category (ENUM)          │      ▼
│ severity (ENUM)          │  ┌──────────────────────┐
│ status (ENUM/FSM)        │  │   report_photos      │
│ lat, lng (GPS)           │  │   report_upvotes     │
│ address                  │  │   report_comments    │
│ region_id (FK)           │  │   report_status_     │
│ upvote_count             │  │     history           │
└─────────────────────────┘  └──────────────────────┘

┌──────────────────────┐    ┌──────────────────────┐
│    notifications      │    │     audit_logs        │
│ (notifikasi otomatis) │    │ (log aktivitas admin) │
└──────────────────────┘    └──────────────────────┘
```

| No | Tabel | Deskripsi |
|---|---|---|
| 1 | `regions` | Data master wilayah/kecamatan |
| 2 | `profiles` | Data pengguna (reporter, officer, admin) |
| 3 | `reports` | Transaksi laporan kerusakan jalan |
| 4 | `report_photos` | Foto bukti kerusakan (before) dan perbaikan (after) |
| 5 | `report_status_history` | Riwayat perubahan status laporan |
| 6 | `report_upvotes` | Dukungan (upvote) masyarakat |
| 7 | `report_comments` | Komentar/diskusi pada laporan |
| 8 | `notifications` | Notifikasi untuk pengguna |
| 9 | `audit_logs` | Log audit aktivitas sistem |

---

## 📸 Screenshot Aplikasi

<!-- Ganti path di bawah dengan screenshot yang sudah diambil -->

| Halaman | Tampilan |
|---|---|
| Halaman Utama (Home) | ![Home](docs/screenshots/1-home.png) |
| Login | ![Login](docs/screenshots/2-login.png) |
| Registrasi | ![Registrasi](docs/screenshots/3-register.png) |
| Peta Persebaran Insiden | ![Peta](docs/screenshots/4-peta-insiden.png) |
| Form Laporan Baru | ![Form Laporan](docs/screenshots/5-form-laporan.png) |
| Dashboard Reporter | ![Dashboard Reporter](docs/screenshots/6-dashboard-reporter.png) |
| Dashboard Officer | ![Dashboard Officer](docs/screenshots/7-dashboard-officer.png) |
| Dashboard Admin | ![Dashboard Admin](docs/screenshots/8-dashboard-admin.png) |
| Halaman Analitik | ![Analitik](docs/screenshots/9-analitik.png) |
| Manajemen Wilayah | ![Manajemen Wilayah](docs/screenshots/10-manajemen-wilayah.png) |

> **Petunjuk:** Ambil screenshot menggunakan `Windows + Shift + S`, simpan di folder `docs/screenshots/`, lalu tambahkan dengan format: `![Deskripsi](docs/screenshots/nama-file.png)`

---

## 📁 Struktur Proyek

```
fixmyroad/
├── frontend/                      # Vue.js 3 SPA
│   ├── src/
│   │   ├── components/            # 12 komponen reusable
│   │   ├── constants/             # Kategori, status, severity
│   │   ├── layouts/               # PublicLayout, WorkspaceLayout
│   │   ├── pages/                 # 21 halaman
│   │   ├── router/                # Vue Router + Navigation Guards
│   │   ├── services/              # Axios API + interceptor
│   │   ├── stores/                # Pinia auth store
│   │   └── types/                 # TypeScript interfaces
│   └── dist/                      # Build output
│
├── backend/                       # Express.js 5 REST API
│   ├── src/
│   │   ├── db/                    # Pool, migrasi (4 file SQL), seed
│   │   ├── middleware/            # Auth, role, error handler
│   │   ├── routes/                # 7 route files
│   │   └── utils/                 # FSM, helpers
│   └── storage/                   # Upload foto laporan
│
├── docs/                          # Dokumentasi & screenshot
├── package.json                   # Monorepo root (npm workspaces)
├── README.md                      # Dokumentasi ini
└── .gitignore                     # File yang diabaikan Git
```

---

## 🏗️ Build Produksi

```bash
npm run build
```

Hasil build:
- Frontend → `frontend/dist/`
- Backend → `backend/dist/`

---

## 👨‍🎓 Identitas Mahasiswa

| | Keterangan |
|---|---|
| **Nama** | Ikhwan Maulana Ivansyah |
| **NIM** | SI20230016 |
| **Semester** | 6 (Enam) |
| **Program Studi** | Sistem Informasi |
| **Tahun Ajaran** | 2025/2026 |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan tugas akademik dan bersifat *open-source* di bawah lisensi [MIT License](LICENSE).

```
MIT License

Copyright (c) 2026 Ikhwan Maulana Ivansyah

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```
