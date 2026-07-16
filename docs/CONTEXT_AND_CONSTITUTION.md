# 🧭 Context & Constitution
## FixMyRoad

---

> **Version** `1.0.0` &nbsp;|&nbsp; **Status** `🟢 Active` &nbsp;|&nbsp; **Last Updated** `2025`
>
> Dokumen ini adalah **single source of truth** untuk semua keputusan teknis, standar kode, dan prinsip pengembangan FixMyRoad. Wajib dibaca sebelum mulai coding.

---

## 📌 Table of Contents

1. [Project Context](#1-project-context)
2. [Tech Stack](#2-tech-stack)
3. [Arsitektur Sistem](#3-arsitektur-sistem)
4. [Struktur Folder](#4-struktur-folder)
5. [Constitution — Prinsip & Standar](#5-constitution)
6. [Design Tokens](#6-design-tokens)
7. [API Contract](#7-api-contract)
8. [Glossary](#8-glossary)

---

## 1. Project Context

### Apa ini?
**FixMyRoad** adalah platform *civic tech* berbasis web yang menlainnyai warga dan Dinas Perhubungan Kabupaten Lombok Tengah dalam penanganan kerusakan fasilitas lalu lintas. Warga melapor via foto + GPS untuk berbagai kategori kerusakan (traffic light, rambu, lampu jalan, halte, dll), Dinas Perhubungan mengelola dan mengupdate status perbaikan secara transparan.

### Kenapa dibangun?
| Masalah | Fakta |
|---------|-------|
| Pelaporan masih manual | Via telepon, WA, atau datang langsung ke kantor Dinas Perhubungan Praya |
| Tidak ada transparansi | Warga tidak tahu apakah laporan ditindaklanjuti |
| Data tidak terpusat | Dinas tidak bisa prioritisasi berdasarkan data |
| Cakupan sempit | Tidak ada kanal untuk laporan rambu, lampu jalan, fasilitas_pejalan_kaki, dll |
| Beban jalan meningkat | Pembangunan KEK Mandalika menambah volume kendaraan di jalan lokal |
| Warga apatis | Karena tidak ada feedback loop yang jelas |

### Siapa penggunanya?
| Role | Siapa | Akses |
|------|-------|-------|
| `public` | Pengunjung tanpa login | Lihat peta & laporan |
| `reporter` | Warga yang login | Buat & track laporan |
| `officer` | Petugas Dinas Perhubungan | Kelola laporan wilayahnya |
| `admin` | Admin internal | Akses penuh sistem |

---

## 2. Tech Stack

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FIXMYROAD TECH STACK                         │
├──────────────────────────────┬──────────────────────────────────────┤
│         FRONTEND             │            BACKEND                   │
│  ─────────────────────────   │  ───────────────────────────────     │
│  Vue 3  (Composition API)    │  Express.js                          │
│  Vite   (bundler)            │  TypeScript (strict)                 │
│  TypeScript (strict)         │  mysql2 (DB driver)                  │
│  PrimeVue v4  (Aura theme)   │  JWT + bcrypt (auth)                 │
│  Tailwind CSS v4             │  Multer (file upload)                │
│  Lucide Vue Next  (icons)    │  cors + helmet (security)            │
│  Motion-v  (animasi)         │  express-validator (input)           │
│  Leaflet.js + OSM  (maps)    │  Nodemailer (email — production)     │
│  Vue Router v4               │                                      │
│  Pinia  (state)              │            DATABASE                  │
│  Axios  (HTTP)               │  ───────────────────────────────     │
│                              │  MySQL 8+ (lokal)                    │
└──────────────────────────────┴──────────────────────────────────────┘

  Dev Ports:  Frontend :5173  |  Backend :3001  |  MySQL :3306
```

---

## 3. Arsitektur Sistem

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          BROWSER                                │
│                                                                 │
│   ┌─────────────────────────────────────────────────────┐      │
│   │                   Vue 3 SPA                         │      │
│   │                                                     │      │
│   │   Pages ──► Components ──► Composables              │      │
│   │                │                │                   │      │
│   │             PrimeVue         Pinia Store             │      │
│   │             Leaflet          Axios Instance          │      │
│   │             Motion-v         ───────────────────────│──┐   │
│   └─────────────────────────────────────────────────────┘  │   │
└────────────────────────────────────────────────────────────────┘
                                                             │
                                                  HTTP/REST (JSON)
                                                             │
┌────────────────────────────────────────────────────────────────┐
│                     Express.js (port 3001)                      │
│                                                                 │
│   Routes ──► Middleware ──► Controllers ──► DB Query           │
│                │                                │              │
│            auth.middleware              mysql2 connection       │
│            upload.middleware                    │              │
│            validator.middleware                 ▼              │
│                                         ┌──────────────┐       │
│                                         │  MySQL 8+    │       │
│                                         │  :3306       │       │
│                                         └──────────────┘       │
└────────────────────────────────────────────────────────────────┘
```

### 3.2 Request Flow

```
User Action (klik submit laporan)
    │
    ▼
Vue Component (NewReport.vue)
    │ emit
    ▼
Composable (useReports.ts)
    │ axios.post
    ▼
Axios Instance (dengan JWT interceptor)
    │ HTTP POST /api/reports
    ▼
Express Router (reports.routes.ts)
    │
    ├── auth.middleware.ts     → verifikasi JWT
    ├── upload.middleware.ts   → handle multipart/foto
    └── validator.middleware.ts→ validasi input
    │
    ▼
Controller (reports.controller.ts)
    │ mysql2 query
    ▼
MySQL Database
    │ result
    ▼
JSON Response → Axios → Composable → Pinia → Component → UI
```

---

## 4. Struktur Folder

```
fixmyroad/
│
├── frontend/                          # Vue 3 + Vite
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   │   ├── css/
│   │   │   │   └── main.css           # Tailwind + PrimeVue theme overrides
│   │   │   └── images/
│   │   │
│   │   ├── components/
│   │   │   ├── map/
│   │   │   │   ├── ReportMap.vue      # Leaflet peta utama
│   │   │   │   ├── MapMarker.vue      # Custom marker per status
│   │   │   │   └── MapPicker.vue      # Drag-pin untuk form laporan
│   │   │   │
│   │   │   ├── report/
│   │   │   │   ├── ReportCard.vue     # Card di dashboard
│   │   │   │   ├── ReportForm.vue     # Form buat laporan
│   │   │   │   ├── StatusBadge.vue    # Badge status berwarna
│   │   │   │   ├── SeverityBadge.vue  # Badge severity
│   │   │   │   ├── PhotoUpload.vue    # Upload + preview foto
│   │   │   │   └── StatusTimeline.vue # Timeline history status
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── StatsCard.vue      # Kartu statistik ringkasan
│   │   │   │   ├── ReportTable.vue    # Tabel laporan officer
│   │   │   │   └── NotifBell.vue      # Bell notifikasi + badge count
│   │   │   │
│   │   │   └── shared/
│   │   │       ├── AppSidebar.vue     # Sidebar navigasi
│   │   │       ├── AppNavbar.vue      # Top navbar mobile
│   │   │       ├── ConfirmDialog.vue  # Dialog konfirmasi aksi destruktif
│   │   │       ├── EmptyState.vue     # Ilustrasi empty state
│   │   │       └── LoadingSkeleton.vue
│   │   │
│   │   ├── composables/
│   │   │   ├── useReports.ts          # CRUD laporan
│   │   │   ├── useAuth.ts             # Login, logout, refresh token
│   │   │   ├── useGeolocation.ts      # GPS + Nominatim geocoding
│   │   │   ├── useNotifications.ts    # Polling notifikasi
│   │   │   └── useFileUpload.ts       # Kompres + upload foto
│   │   │
│   │   ├── layouts/
│   │   │   ├── DefaultLayout.vue      # Layout dengan sidebar (auth)
│   │   │   └── PublicLayout.vue       # Layout tanpa sidebar (public)
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.vue           # Landing + peta publik
│   │   │   ├── LoginPage.vue
│   │   │   ├── RegisterPage.vue
│   │   │   ├── reports/
│   │   │   │   ├── NewReportPage.vue
│   │   │   │   └── ReportDetailPage.vue
│   │   │   ├── dashboard/
│   │   │   │   ├── ReporterDashboard.vue
│   │   │   │   └── OfficerDashboard.vue
│   │   │   └── admin/
│   │   │       └── AdminDashboard.vue
│   │   │
│   │   ├── router/
│   │   │   └── index.ts               # Route definitions + guards
│   │   │
│   │   ├── stores/
│   │   │   ├── auth.store.ts          # User session, token
│   │   │   ├── reports.store.ts       # Report list, filters
│   │   │   └── notifications.store.ts
│   │   │
│   │   ├── types/
│   │   │   └── index.ts               # Shared TypeScript interfaces
│   │   │
│   │   └── main.ts
│   │
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── package.json
│
├── backend/                           # Express.js
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── reports.controller.ts
│   │   │   ├── regions.controller.ts
│   │   │   ├── notifications.controller.ts
│   │   │   └── admin.controller.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts     # Verifikasi JWT
│   │   │   ├── upload.middleware.ts   # Multer config
│   │   │   ├── validate.middleware.ts # express-validator runner
│   │   │   └── rateLimiter.ts        # Rate limiting per IP
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── reports.routes.ts
│   │   │   ├── regions.routes.ts
│   │   │   ├── notifications.routes.ts
│   │   │   └── admin.routes.ts
│   │   │
│   │   ├── db/
│   │   │   └── connection.ts          # mysql2 pool
│   │   │
│   │   ├── utils/
│   │   │   ├── jwt.utils.ts
│   │   │   └── fsm.utils.ts           # State machine validator
│   │   │
│   │   └── app.ts                     # Express app entry
│   │
│   ├── storage/
│   │   └── report-photos/             # Foto laporan (lokal)
│   │
│   ├── .env
│   ├── .env.example
│   └── package.json
│
└── docs/
    ├── PRD.md
    ├── ADR.md
    ├── CONTEXT_AND_CONSTITUTION.md
    ├── DATABASE_SCHEMA.md
    └── USER_ROLES_AND_PERMISSIONS.md
```

---

## 5. Constitution

### 5.1 Prinsip Utama

| # | Prinsip | Deskripsi |
|---|---------|-----------|
| P1 | **Mobile First** | Desain & test di mobile (320px) sebelum desktop. Mayoritas user melapor dari HP langsung di lokasi. |
| P2 | **Simplicity Over Features** | Alur lapor → submit harus selesai dalam ≤ 3 tap. Jika ada konflik feature vs simplisitas, pilih simplisitas. |
| P3 | **Data Integrity** | Setiap laporan wajib punya ≥ 1 foto + koordinat GPS valid. Tidak ada laporan tanpa bukti. |
| P4 | **Transparent by Default** | Semua laporan bisa dilihat publik tanpa login. Hanya PII reporter yang disembunyikan. |
| P5 | **Fail Loudly** | Error harus selalu ditampilkan ke user dengan pesan yang jelas. Tidak ada silent failure. |

---

### 5.2 Coding Standards

#### TypeScript

```typescript
// ✅ BENAR — typed props
interface ReportCardProps {
  id: string
  title: string
  category: 'traffic_light' | 'rambu' | 'lampu_jalan' | 'marka_jalan' | 'fasilitas_pejalan_kaki' | 'halte' | 'lainnya' | 'lainnya'
  status: 'menunggu' | 'diverifikasi' | 'diproses' | 'selesai' | 'ditolak'
  severity: 'ringan' | 'sedang' | 'berat'
  createdAt: Date
}

// ❌ SALAH — any type
const report: any = {}
```

#### Naming Convention

| Jenis | Convention | Contoh |
|-------|-----------|--------|
| Component | PascalCase | `ReportCard.vue`, `MapPicker.vue` |
| Composable | camelCase + `use` prefix | `useReports.ts`, `useGeolocation.ts` |
| Store | camelCase + `.store` suffix | `auth.store.ts` |
| Route handler | camelCase | `getReports`, `createReport` |
| DB columns | snake_case | `created_at`, `reporter_id` |
| Env vars | UPPER_SNAKE_CASE | `JWT_SECRET`, `DB_HOST` |
| CSS classes | Tailwind utilities | Tidak ada custom class kecuali di `main.css` |

#### Component Rules

```
✅ Satu komponen = satu tanggung jawab
✅ Props selalu typed dengan interface
✅ Emits selalu typed
✅ Logic bisnis di composable, bukan di template
✅ Tidak ada direct DOM manipulation — gunakan Vue refs
✅ Semua async operation punya loading + error state
```

#### API Rules

```
✅ Semua Axios call via composable atau store, BUKAN langsung di komponen
✅ Base URL dari VITE_API_URL env variable
✅ Axios interceptor untuk attach JWT ke setiap request
✅ Axios interceptor untuk auto-refresh token saat 401
✅ Error response selalu ditampilkan via PrimeVue Toast
```

#### Security Rules

```
✅ JWT Refresh Token di HttpOnly cookie (bukan localStorage)
✅ Access Token di Pinia memory state
✅ Input sanitization di backend sebelum masuk DB
✅ File upload: validasi MIME type + ukuran di backend (jangan hanya frontend)
✅ Semua route protected wajib pakai auth.middleware.ts
✅ Tidak ada secret key hardcoded — selalu dari .env
```

---

### 5.3 UX & Animation Rules

#### Form UX

```
✅ Setiap input punya label yang jelas
✅ Error message tampil inline, bukan hanya alert
✅ Submit button disabled + loading spinner saat proses
✅ Konfirmasi dialog sebelum aksi destruktif (hapus, tolak)
✅ Toast notifikasi untuk aksi sukses
```

#### Motion Guidelines (Motion-v)

```typescript
// Page transition — setiap page masuk
const pageTransition = {
  initial:  { opacity: 0, y: 8 },
  animate:  { opacity: 1, y: 0 },
  exit:     { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: 'easeOut' }
}

// Card hover
const cardHover = {
  whileHover: { y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' },
  transition: { duration: 0.2 }
}

// Modal / Dialog
const modalAnimation = {
  initial:  { opacity: 0, scale: 0.95 },
  animate:  { opacity: 1, scale: 1 },
  transition: { type: 'spring', stiffness: 300, damping: 25 }
}

// List item stagger
const listItem = (index: number) => ({
  initial:  { opacity: 0, x: -16 },
  animate:  { opacity: 1, x: 0 },
  transition: { delay: index * 0.05 }
})
```

#### Peta Rules

```
Default center:  lat -8.7, lng 116.3, zoom 11 (pusat Lombok Tengah)
After GPS:       Auto-center ke lokasi user, zoom 15
Clustering:      Auto-cluster jika > 10 marker dalam viewport
Marker color:    Sesuai status (lihat Design Tokens)
Popup:           Tampil judul + severity + tanggal + link detail
```

---

### 5.4 ❌ What NOT To Do

```
❌ Jangan gunakan `any` type di TypeScript
❌ Jangan simpan JWT di localStorage
❌ Jangan panggil API langsung dari template Vue
❌ Jangan simpan foto tanpa kompres terlebih dahulu
❌ Jangan expose data pribadi reporter di peta publik
❌ Jangan redirect ke halaman error tanpa pesan yang jelas
❌ Jangan bypass validasi di frontend saja — selalu validasi ulang di backend
❌ Jangan commit .env ke git
❌ Jangan hardcode URL API — selalu dari VITE_API_URL
```

---

## 6. Design Tokens

### Status Colors

| Status | Hex | Tailwind bg | Tailwind text |
|--------|-----|-------------|---------------|
| `menunggu` | `#F59E0B` | `bg-amber-100` | `text-amber-700` |
| `diverifikasi` | `#3B82F6` | `bg-blue-100` | `text-blue-700` |
| `diproses` | `#8B5CF6` | `bg-violet-100` | `text-violet-700` |
| `selesai` | `#10B981` | `bg-emerald-100` | `text-emerald-700` |
| `ditolak` | `#EF4444` | `bg-red-100` | `text-red-700` |

### Severity Colors

| Severity | Hex | Tailwind bg | Tailwind text |
|----------|-----|-------------|---------------|
| `ringan` | `#EAB308` | `bg-yellow-50` | `text-yellow-700` |
| `sedang` | `#F97316` | `bg-orange-50` | `text-orange-700` |
| `berat` | `#DC2626` | `bg-red-50` | `text-red-700` |

### Spacing & Radius

```
Card padding:     p-6 (1.5rem)
Card radius:      rounded-xl (0.75rem)
Button radius:    rounded-lg (0.5rem)
Input radius:     rounded-lg (0.5rem)
Badge radius:     rounded-full
Sidebar width:    256px (expanded) / 68px (collapsed)
Content max-w:    1280px
```

---

## 7. API Contract

### Base URL
```
Development:  http://localhost:3001/api
Production:   https://api.fixmyroad.id/api
```

### Auth Endpoints

```
POST   /api/auth/register     Body: { full_name, email, password }
POST   /api/auth/login        Body: { email, password }
POST   /api/auth/refresh      Cookie: refreshToken
POST   /api/auth/logout       Cookie: refreshToken
GET    /api/auth/me           Header: Authorization Bearer <token>
```

### Reports Endpoints

```
GET    /api/reports           Query: ?status=&category=&severity=&region_id=&page=&limit=
GET    /api/reports/:id
POST   /api/reports           Auth: reporter  Body: multipart/form-data
PATCH  /api/reports/:id/status Auth: officer  Body: { status, note, reject_reason? }
DELETE /api/reports/:id       Auth: admin
```

### Response Format

```typescript
// Success
{
  success: true,
  data: T,
  meta?: { page, limit, total }  // untuk list response
}

// Error
{
  success: false,
  message: string,
  errors?: Record<string, string>  // field-level errors untuk form
}
```

---

## 8. Glossary

| Term | Definisi |
|------|----------|
| **Laporan** | Satu entry pelaporan kerusakan fasilitas perlengkapan jalan yang dibuat warga |
| **Kategori** | Jenis fasilitas lalu lintas yang rusak: traffic_light, rambu, lampu_jalan, marka_jalan, fasilitas_pejalan_kaki, halte, lainnya |
| **Reporter** | Warga yang membuat laporan (role: `reporter`) |
| **Officer** | Petugas Dinas Perhubungan yang mengelola laporan wilayahnya (role: `officer`) |
| **Wilayah** | Unit administratif kabupaten/kota — scope kerja satu officer |
| **Severity** | Tingkat kerusakan: `ringan`, `sedang`, `berat` |
| **Status** | State lifecycle laporan: `menunggu` → `diverifikasi` → `diproses` → `selesai` |
| **Status History** | Log immutable semua perubahan status + timestamp + actor |
| **Upvote** | Konfirmasi dari warga lain bahwa laporan tersebut valid |
| **FSM** | Finite State Machine — mekanisme kontrol transisi status laporan |
| **PII** | Personally Identifiable Information — data pribadi yang harus dilindungi |
| **Reverse Geocoding** | Konversi koordinat lat/lng → nama jalan/wilayah (via Nominatim) |
