# 🏗️ Architecture Decision Records
## FixMyRoad

---

> **Format** setiap ADR mengikuti standar [MADR](https://adr.github.io/madr/) *(Markdown Architectural Decision Records)*

| Field | Value |
|-------|-------|
| Project | FixMyRoad |
| Status | 🟢 All Accepted |
| Last Updated | 2025 |

---

## 📌 Index

| ID | Judul | Status |
|----|-------|--------|
| [ADR-001](#adr-001) | Tech Stack — Vue 3 + Vite + Express.js + MySQL | ✅ Accepted |
| [ADR-002](#adr-002) | Maps — Leaflet.js + OpenStreetMap | ✅ Accepted |
| [ADR-003](#adr-003) | File Upload — Local Filesystem + Client Compression | ✅ Accepted |
| [ADR-004](#adr-004) | Report Status — Finite State Machine | ✅ Accepted |
| [ADR-005](#adr-005) | Geolocation — Browser GPS + Nominatim Reverse Geocoding | ✅ Accepted |
| [ADR-006](#adr-006) | Notification — In-App (MVP) → Email (Production) | ✅ Accepted |
| [ADR-007](#adr-007) | Authentication — JWT + bcrypt + HttpOnly Cookie | ✅ Accepted |
| [ADR-008](#adr-008) | Deployment — Local Dev → VPS Production | ✅ Accepted |

---

## ADR-001

# Tech Stack — Vue 3 + Vite + Express.js + MySQL

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025` &nbsp;|&nbsp; **Deciders:** Engineering Team

---

### 🔍 Context

Butuh tech stack yang memenuhi kriteria berikut untuk 1 developer membangun MVP dalam 4 minggu:

- UI profesional, minimalis, mendukung dark mode
- Icon set yang konsisten dan ringan
- Animasi yang smooth dan modern
- Auth custom (tidak bergantung BaaS)
- Database lokal tanpa biaya
- File storage lokal untuk foto laporan
- Mudah di-maintain dan di-extend ke production

### ✅ Decision

```
┌──────────────────────────────────────────────────────────────┐
│                       FINAL STACK                            │
├─────────────────────────┬────────────────────────────────────┤
│  FRONTEND               │  BACKEND                           │
│                         │                                    │
│  Vue 3 v3.5             │  Express.js v4.21                  │
│  Vite v6.0              │  mysql2 v3.11                      │
│  TypeScript v5.7        │  TypeScript v5.7                   │
│  PrimeVue v4.3          │  JWT (jsonwebtoken) v9.0           │
│  Tailwind CSS v4.0      │  bcrypt v5.1                       │
│  Lucide Vue Next v0.468 │  Multer v1.4                       │
│  Motion-v v11.0         │  cors v2.8                         │
│  Leaflet.js v1.9        │  helmet v8.0                       │
│  Vue Router v4.5        │  express-validator v7.2            │
│  Pinia v2.3             │  Nodemailer v6.9 (production)      │
│  Axios v1.7             │                                    │
│                         │  DATABASE                          │
│                         │  MySQL v8.0+                       │
└─────────────────────────┴────────────────────────────────────┘
```

### 📊 Options Considered

#### UI Component Library

| Option | Pros | Cons | Score |
|--------|------|------|:-----:|
| **PrimeVue v4** *(chosen)* | Lengkap, Aura theme minimalis, dark mode bawaan, aktif dikembangkan | Ukuran bundle lebih besar | ⭐ 9/10 |
| Vuetify 3 | Mature, banyak komponen | Material design — terlalu "Google-ish", bukan minimalis | 6/10 |
| Naive UI | Minimalis, TypeScript-first | Komunitas lebih kecil, dokumentasi kurang | 7/10 |
| shadcn-vue | Bagus, tapi butuh konfigurasi manual tiap komponen | Time-consuming untuk MVP | 7/10 |

#### Animation Library

| Option | Pros | Cons | Score |
|--------|------|------|:-----:|
| **Motion-v** *(chosen)* | Port Framer Motion, gesture support, layout animation | Relative baru | ⭐ 9/10 |
| @vueuse/motion | Lightweight, Vue-native | Fitur terbatas dibanding Framer Motion | 7/10 |
| GSAP | Paling powerful | Overkill untuk kebutuhan MVP, license berbayar untuk commercial | 6/10 |
| CSS transitions only | Zero dependency | Terbatas untuk complex animations | 5/10 |

#### Backend Framework

| Option | Pros | Cons | Score |
|--------|------|------|:-----:|
| **Express.js** *(chosen)* | Minimal, familiar, ekosistem luas, cepat setup | Tidak ada struktur opinionated | ⭐ 9/10 |
| Fastify | Lebih cepat dari Express | Kurva belajar, ekosistem lebih kecil | 7/10 |
| NestJS | Structured, TypeScript-native | Terlalu heavyweight untuk MVP | 6/10 |
| Hono | Sangat ringan, modern | Terlalu baru, ekosistem belum mature | 7/10 |

### ⚖️ Consequences

```
✅ POSITIF
├── Zero biaya — tidak ada subscription BaaS
├── Full control atas data, schema, dan business logic
├── UI profesional dengan PrimeVue Aura theme
├── Animasi smooth dan modern dengan Motion-v
├── Icon konsisten dengan Lucide Vue Next
├── Bisa kerja offline (tidak butuh internet)
└── TypeScript end-to-end — type safety frontend & backend

⚠️ TRADE-OFFS
├── Auth harus dibangun sendiri (JWT + refresh token)
├── File storage harus dikelola sendiri
├── Tidak ada realtime out-of-the-box (polling sebagai alternatif)
└── Saat production, butuh setup Nginx + PM2
```

---

## ADR-002

# Maps — Leaflet.js + OpenStreetMap

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

Platform membutuhkan peta interaktif untuk menampilkan marker laporan jalan rusak, mendukung clustering, popup detail, dan drag-pin untuk koreksi lokasi.

### ✅ Decision

Gunakan **Leaflet.js** dengan tile layer **OpenStreetMap (OSM)** via `@vue-leaflet/vue-leaflet`.

### 📊 Options Considered

| Option | Biaya | Fitur | Kecocokan | Score |
|--------|:-----:|-------|-----------|:-----:|
| **Leaflet.js + OSM** *(chosen)* | Gratis | Marker, cluster, popup, drag pin | Sangat cocok untuk MVP | ⭐ 9/10 |
| Google Maps API | $0 s/d $200/bulan | Sangat lengkap | Overkill + ada biaya | 7/10 |
| Mapbox GL JS | Free tier terbatas | Modern, vector tiles | Berbayar di skala | 7/10 |
| MapLibre GL JS | Gratis | Fork open source Mapbox | Lebih kompleks dari Leaflet | 7/10 |

### 🔧 Implementation Details

```
Library:    @vue-leaflet/vue-leaflet
Plugin:     leaflet.markercluster (clustering)
Geocoding:  Nominatim API (gratis, rate-limit: 1 req/detik)

Default center: lat -8.7195, lng 116.2706, zoom 11 (Lombok Tengah)
Marker colors:  Sesuai status (amber/blue/violet/green/red)
Cluster:        Auto-cluster jika > 10 marker dalam viewport
```

### ⚖️ Consequences

```
✅ POSITIF
├── Zero biaya tanpa batas penggunaan
├── Data peta selalu up-to-date (kontribusi komunitas OSM)
├── Ekosistem plugin mature (clustering, heatmap, routing)
└── Bundle size kecil (~40KB gzipped)

⚠️ TRADE-OFFS
├── Geocoding Nominatim ada rate limit → perlu throttle/debounce
├── Tile loading lebih lambat dari Google Maps di koneksi lambat
└── Tidak ada Places autocomplete → input alamat manual sebagai fallback
```

---

## ADR-003

# File Upload — Local Filesystem + Client-side Compression

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

User mengupload foto langsung dari kamera HP. Foto native bisa mencapai 4-15 MB. Tanpa kompresi, storage cepat penuh dan loading peta lambat karena thumbnail besar.

### ✅ Decision

1. **Client-side:** Kompres foto menggunakan `browser-image-compression` sebelum upload
2. **Server-side:** Terima file via `Multer`, simpan ke filesystem lokal di `backend/storage/report-photos/{report_id}/`
3. **Serve:** Express static middleware melayani foto via URL `/storage/report-photos/...`

### 🔧 Compression Config

```typescript
// browser-image-compression options
{
  maxSizeMB: 0.5,          // target 500 KB
  maxWidthOrHeight: 1280,  // max resolusi 1280px
  useWebWorker: true,      // tidak block UI thread
  fileType: 'image/jpeg',
  initialQuality: 0.8
}
```

### 🔧 Storage Structure

```
backend/
└── storage/
    └── report-photos/
        └── {report_id}/
            ├── cover_{timestamp}.jpg    ← foto pertama = cover
            ├── photo_{timestamp}.jpg
            └── photo_{timestamp}.jpg
```

### ⚖️ Consequences

```
✅ POSITIF
├── Tidak butuh cloud storage — zero biaya
├── Kompresi di client → server tidak dibebani CPU
├── Thumbnail peta loading cepat (< 500KB per foto)
└── Mudah di-inspect langsung di folder

⚠️ TRADE-OFFS
├── Storage bergantung pada disk server → perlu monitoring
├── Tidak ada CDN → loading lambat jika server jauh dari user
└── Saat scale-up, perlu migrasi ke S3 / Cloudflare R2
```

### 🔮 Migration Path (Production)

```
Local FS  ──►  Cloudflare R2 (S3-compatible, free 10GB)
               └── Ganti storage driver di upload.middleware.ts
               └── Update URL generation di controller
               └── Estimasi effort: 1 hari
```

---

## ADR-004

# Report Status — Finite State Machine

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

Laporan memiliki lifecycle dari dibuat hingga selesai atau ditolak. Perlu definisi state yang jelas, transisi yang terkontrol, dan validasi di backend agar tidak bisa "skip" state secara sembarangan.

### ✅ Decision

Implementasikan **Finite State Machine (FSM)** sederhana dengan 5 state dan transisi yang terdefinisi eksplisit.

### 🔄 State Diagram

```
                    ┌─────────────┐
                    │             │
          ┌────────►│  menunggu   │◄────────┐
          │         │             │         │
          │         └──────┬──────┘         │
          │                │                │
          │    ┌───────────┴───────────┐    │
          │    ▼                       ▼    │
          │  [diverifikasi]         [ditolak]
          │         │                       │
          │         ▼                       │
          │    [diproses]   ───────────────►│
          │         │                       │
          │         ▼                       │
          └─── [selesai] ──────────────────►│
                                            │
                              re-open (admin only)
```

### 📋 State Definitions

| State | Aktor yang Set | Deskripsi | UI Color |
|-------|---------------|-----------|----------|
| `menunggu` | Sistem (otomatis) | Laporan baru, belum direview | 🟡 Amber |
| `diverifikasi` | Officer / Admin | Laporan valid, dijadwalkan diperbaiki | 🔵 Blue |
| `diproses` | Officer / Admin | Tim lapangan sedang mengerjakan | 🟣 Violet |
| `selesai` | Officer / Admin | Perbaikan selesai, foto after diupload | 🟢 Green |
| `ditolak` | Officer / Admin | Duplikat, di luar kewenangan, atau tidak valid | 🔴 Red |

### 🔒 Allowed Transitions

```typescript
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  menunggu:     ['diverifikasi', 'ditolak'],
  diverifikasi: ['diproses', 'ditolak'],
  diproses:     ['selesai', 'ditolak'],
  selesai:      [],                        // terminal state (officer)
  ditolak:      ['diverifikasi'],          // re-open (admin only)
}
```

### 🔧 Validation Rules

| Transisi | Validasi Tambahan |
|----------|-------------------|
| Apapun → `ditolak` | Field `reject_reason` wajib diisi |
| `diproses` → `selesai` | Minimal 1 foto `type: 'after'` sudah diupload |
| `ditolak` → `diverifikasi` | Hanya role `admin` |

### ⚖️ Consequences

```
✅ POSITIF
├── State transition terkontrol — tidak bisa loncat sembarangan
├── Mudah di-audit via report_status_history log
├── UI bisa render tombol aksi yang relevan saja per state
└── Logic validasi terpusat di backend, tidak duplikat di frontend

⚠️ TRADE-OFFS
└── Tidak ada approval flow bertingkat (acceptable untuk MVP)
```

---

## ADR-005

# Geolocation — Browser GPS + Nominatim Reverse Geocoding

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

Setiap laporan harus memiliki koordinat GPS yang akurat dan terhubung ke wilayah administratif (kabupaten/kota) untuk di-route ke officer yang tepat.

### ✅ Decision

```
Step 1: Browser Geolocation API
        └── navigator.geolocation.getCurrentPosition()
        └── Timeout: 10 detik | enableHighAccuracy: true

Step 2: Nominatim Reverse Geocoding (gratis)
        └── GET https://nominatim.openstreetmap.org/reverse
            ?lat={lat}&lon={lng}&format=json
        └── Extract: address.city / address.county → region_id lookup

Step 3: Display di peta Leaflet
        └── User bisa drag pin untuk koreksi (fitur P1)
        └── Alamat auto-update saat pin dipindah
```

### 🔧 Nominatim Throttle Strategy

```typescript
// Debounce saat drag pin — hindari spam request
const debouncedReverseGeocode = useDebounceFn(reverseGeocode, 800)

// Header wajib untuk comply dengan Nominatim ToS
headers: {
  'User-Agent': 'FixMyRoad/1.0 (fixmyroad@example.com)'
}
```

### ⚖️ Consequences

```
✅ POSITIF
├── Zero biaya geocoding
├── User tidak perlu ketik alamat — UX lebih cepat
└── Koordinat akurat untuk routing ke officer yang benar

⚠️ TRADE-OFFS
├── GPS tidak akurat di dalam gedung → fallback ke input manual
├── Nominatim rate limit 1 req/detik → perlu debounce saat drag
└── Jika Nominatim down → alamat kosong, tapi koordinat tetap tersimpan
```

---

## ADR-006

# Notification — In-App (MVP) → Email (Production)

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

User perlu notifikasi saat terjadi event penting (status laporan berubah, laporan baru masuk di wilayah officer). Push notification butuh service worker dan lebih kompleks. Untuk MVP lokal, cukup in-app.

### ✅ Decision

**Fase MVP (Lokal):** In-app notification via tabel `notifications` di MySQL + polling setiap 30 detik saat user aktif.

**Fase Production:** Tambah email notification via `Nodemailer` + SMTP gratis (Gmail/Brevo).

### 🔧 Notification Events

| Event | Trigger | Penerima |
|-------|---------|---------|
| Status laporan berubah | After UPDATE reports.status | Reporter (pemilik laporan) |
| Laporan baru masuk di wilayah | After INSERT reports | Officer dengan `region_id` yang cocok |
| Laporan di-assign ke officer | After officer assignment | Officer yang di-assign |

### 🔧 Polling Strategy (MVP)

```typescript
// Poll setiap 30 detik hanya jika user aktif di tab
// Gunakan Page Visibility API untuk pause saat tab tidak aktif
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInterval(pollInterval)
  else startPolling()
})
```

### 🔮 Production Upgrade Path

```
In-app polling
      │
      ▼
Nodemailer + Gmail SMTP (gratis 500 email/hari)
      │
      ▼ (jika skala besar)
Resend / Brevo (3.000 email/bulan gratis)
      │
      ▼ (jika butuh realtime)
WebSocket (Socket.io) atau Server-Sent Events
```

### ⚖️ Consequences

```
✅ POSITIF
├── Zero external dependency untuk MVP
├── Mudah diimplementasi: INSERT ke tabel notifications
└── Bisa upgrade bertahap ke email/websocket tanpa refactor besar

⚠️ TRADE-OFFS
├── Polling = tidak realtime (ada delay ~30 detik)
└── User harus buka app untuk lihat notifikasi
```

---

## ADR-007

# Authentication — JWT + bcrypt + HttpOnly Cookie

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

Autentikasi kustom dibutuhkan karena tidak menggunakan BaaS. Pilihan penyimpanan token (localStorage vs cookie) berdampak signifikan pada keamanan.

### ✅ Decision

```
Register/Login
      │
      ▼
bcrypt.hash(password, 12) → simpan di DB
      │
      ▼
Sukses Login → generate 2 token:
  ├── Access Token  (JWT, exp: 15 menit)
  └── Refresh Token (JWT, exp: 7 hari) → simpan di DB

Storage:
  ├── Access Token  → Memory (Pinia store) — hilang saat refresh
  └── Refresh Token → HttpOnly Cookie — tidak bisa diakses JS

Auto-refresh:
  └── Axios interceptor: jika 401, call /api/auth/refresh
      └── Dapat access token baru → retry request original
```

### 📊 Token Storage Comparison

| Metode | XSS Risk | CSRF Risk | Recommended |
|--------|:--------:|:---------:|:-----------:|
| localStorage | 🔴 Tinggi | 🟢 Rendah | ❌ |
| sessionStorage | 🔴 Tinggi | 🟢 Rendah | ❌ |
| **HttpOnly Cookie** *(chosen)* | 🟢 Rendah | 🟡 Medium* | ✅ |
| Memory only | 🟢 Rendah | 🟢 Rendah | ✅ (tapi hilang saat refresh) |

> *CSRF mitigasi via `SameSite=Strict` cookie attribute + CSRF token untuk state-changing requests.

### ⚖️ Consequences

```
✅ POSITIF
├── HttpOnly cookie tidak bisa diakses XSS attack
├── SameSite=Strict melindungi dari CSRF
├── Refresh token rotation — refresh token lama invalid setelah dipakai
└── Access token di memory — hilang saat tab ditutup (security feature)

⚠️ TRADE-OFFS
├── Lebih kompleks dari localStorage simpan token
└── Butuh cookie configuration yang benar di Express (cors + credentials)
```

---

## ADR-008

# Deployment — Local Dev → VPS Production

**Status:** `✅ Accepted` &nbsp;|&nbsp; **Date:** `2025`

---

### 🔍 Context

Fase MVP berjalan di lokal. Perlu rencana deployment yang jelas untuk fase production tanpa perlu re-arsitektur.

### ✅ Decision

```
FASE MVP (Local Development)
┌──────────────────────────────────────────┐
│  Terminal 1: cd frontend && npm run dev  │  :5173
│  Terminal 2: cd backend && npm run dev   │  :3001
│  MySQL: XAMPP / Laragon / MySQL 8        │  :3306
│  Storage: backend/storage/ (filesystem) │
└──────────────────────────────────────────┘

FASE PRODUCTION (VPS)
┌──────────────────────────────────────────────────────────┐
│  Nginx                                                   │
│  ├── / → serve Vue static build (dist/)                 │
│  └── /api/* → proxy_pass http://localhost:3001           │
│                                                          │
│  PM2                                                     │
│  └── node dist/app.js (Express, cluster mode)           │
│                                                          │
│  MySQL                                                   │
│  └── Dedicated DB server atau sama dengan app server    │
│                                                          │
│  Storage                                                 │
│  └── /var/www/fixmyroad/storage/ (atau S3-compatible)   │
└──────────────────────────────────────────────────────────┘
```

### 🔧 Environment Variables

```bash
# backend/.env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fixmyroad
DB_USER=root
DB_PASS=
JWT_SECRET=<random-256-bit-string>
JWT_REFRESH_SECRET=<random-256-bit-string>
STORAGE_PATH=./storage/report-photos
STORAGE_BASE_URL=http://localhost:3001/storage/report-photos
CORS_ORIGIN=http://localhost:5173

# frontend/.env
VITE_API_URL=http://localhost:3001
```

### ⚖️ Consequences

```
✅ POSITIF
├── Zero biaya untuk development
├── Tidak butuh internet — bisa coding offline
├── Setup < 30 menit dari clone ke running
└── Path production clear — tidak ada perubahan arsitektur besar

⚠️ TRADE-OFFS
└── Saat production, perlu konfigurasi Nginx + SSL (Let's Encrypt)
    dan pastikan environment variables tidak ter-expose
```
