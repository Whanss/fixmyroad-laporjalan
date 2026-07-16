# 📋 Product Requirement Document
## FixMyRoad — Civic Tech Platform Pelaporan fasilitas perlengkapan jalan

---

> **Version** `1.0.0-MVP` &nbsp;|&nbsp; **Status** `🟢 Active` &nbsp;|&nbsp; **SDG** `⚙️ SDG 9 — Industri, Inovasi & Infrastruktur` &nbsp;|&nbsp; **Last Updated** `2025`

---

## 📌 Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Space](#2-problem-space)
3. [Solution Overview](#3-solution-overview)
4. [User Personas](#4-user-personas)
5. [Feature Scope](#5-feature-scope)
6. [User Stories](#6-user-stories)
7. [User Flows](#7-user-flows)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Design System](#9-design-system)
10. [Out of Scope](#10-out-of-scope)
11. [Success Metrics](#11-success-metrics)
12. [Timeline MVP](#12-timeline-mvp)

---

## 1. Executive Summary

**FixMyRoad** adalah platform *civic tech* berbasis web yang menlainnyai warga dan pemerintah daerah dalam penanganan kerusakan fasilitas perlengkapan jalan di Kabupaten Lombok Tengah. Warga dapat melaporkan berbagai jenis kerusakan — mulai dari rambu rusak, rambu hilang, lampu jalan mati, hingga lampu PJU mati — menggunakan foto + GPS, dan Dinas Perhubungan dapat mengelola, memverifikasi, serta mengupdate status perbaikan secara transparan.

```
┌─────────────────────────────────────────────────────────────────┐
│                        CORE VALUE LOOP                          │
│                                                                 │
│   Warga             Platform              Dinas Perhubungan              │
│   Lapor  ────────►  Routing  ──────────►  Terima                │
│     ▲               Otomatis              Update                │
│     │                                       │                   │
│     └─────────── Notifikasi ◄───────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Problem Space

### 2.1 Konteks Masalah

**Lombok Tengah** adalah kabupaten dengan luas 1.208 km² yang mencakup Kota Praya, kawasan wisata Mandalika (KEK), dan puluhan desa terpencil. Pasca-gempa 2018 dan pesatnya pembangunan Mandalika, volume kendaraan meningkat drastis namun kondisi jalan dan fasilitas pendukungnya belum mengimbanginya. Proses pelaporan kerusakan masih sangat manual dan tidak efisien:

| Kondisi Saat Ini | Dampak |
|-----------------|--------|
| Laporan via telepon / datang langsung ke kantor | Banyak laporan hilang, tidak tercatat |
| Laporan via WhatsApp grup tidak terstruktur | Data tidak bisa dianalisis atau diprioritaskan |
| Tidak ada sistem tracking status | Warga tidak tahu apakah laporan ditindaklanjuti |
| Data kerusakan tidak terpusat | Dinas kesulitan prioritisasi dan alokasi anggaran |
| Tidak ada bukti visual yang terstandarisasi | Verifikasi laporan lambat dan subjektif |
| Cakupan laporan hanya rambu rusak | Fasilitas lain (rambu, lampu, fasilitas_pejalan_kaki) tidak terdata |

### 2.2 Root Cause Analysis

```
Fasilitas perlengkapan jalan rusak / tidak berfungsi
         │
         ├─── Laporan tidak sampai ke pejabat yang berwenang
         │         └─── Tidak ada kanal digital yang terintegrasi
         │
         ├─── Dinas tidak tahu prioritas
         │         └─── Tidak ada data kategori, severity, dan lokasi yang akurat
         │
         ├─── Cakupan laporan terbatas
         │         └─── Warga hanya bisa lapor rambu rusak, bukan rambu/lampu/fasilitas_pejalan_kaki
         │
         └─── Warga apatis melapor
                   └─── Tidak ada feedback loop — laporan sebelumnya tidak ditindaklanjuti
```

### 2.3 Opportunity Statement

> *"Jika warga Lombok Tengah bisa melapor kerusakan fasilitas perlengkapan jalan dalam < 2 menit — baik itu rambu rusak, rambu hilang, lampu mati, maupun lampu PJU mati — dan jika Dinas Perhubungan Lombok Tengah punya dashboard terpusat untuk semua laporan di wilayahnya, maka waktu respons perbaikan bisa dipotong dari rata-rata 30+ hari menjadi < 7 hari."*

---

## 3. Solution Overview

### 3.1 Platform Capabilities

```
┌──────────────────────────────────────────────────────────────────────┐
│                         FIXMYROAD PLATFORM                           │
├─────────────────────┬────────────────────────┬───────────────────────┤
│   🗺️  PUBLIC MAP     │   📱 REPORTER PORTAL   │   🏢 OFFICER DASHBOARD │
│                     │                        │                       │
│ Peta semua laporan  │ Form laporan (foto+GPS) │ Inbox laporan masuk   │
│ Filter by status    │ Tracking status         │ Update status + notes │
│ Statistik wilayah   │ Riwayat laporan         │ Foto progress         │
│ Tanpa login         │ Notifikasi              │ Export CSV            │
└─────────────────────┴────────────────────────┴───────────────────────┘
```

### 3.2 Lifecycle Laporan

```
 REPORTER                    SISTEM                      OFFICER
    │                           │                            │
    │── Buat Laporan ──────────►│                            │
    │   (foto + GPS + severity) │── Route ke Wilayah ───────►│
    │                           │                            │── Review
    │                           │                            │
    │◄── Notif: Diverifikasi ───│◄─── Update Status ─────────│
    │                           │                            │── Kirim Tim
    │◄── Notif: Diproses ───────│◄─── Update Status ─────────│
    │                           │                            │── Upload Foto After
    │◄── Notif: Selesai ────────│◄─── Update Status ─────────│
    │                           │                            │
```

---

## 4. User Personas

### 👤 Persona 1 — Sahrul *(Reporter)*

```
┌─────────────────────────────────────────────────────┐
│  Sahrul, 28 tahun                                   │
│  Petani, tinggal di Kecamatan Pujut, Lombok Tengah  │
├─────────────────────────────────────────────────────┤
│  PAIN POINTS                                        │
│  • Jalan menuju kebun rusak parah, motor sering     │
│    bocor dan jatuh terutama saat musim hujan        │
│  • Tidak tahu harus lapor ke mana dan via apa       │
│  • Pernah lapor ke kepala desa tapi tidak ada       │
│    tindak lanjut hingga berbulan-bulan              │
├─────────────────────────────────────────────────────┤
│  GOALS                                              │
│  • Melapor cepat langsung dari lokasi               │
│  • Tahu apakah laporan saya ditindaklanjuti         │
│  • Tidak perlu registrasi yang rumit                │
├─────────────────────────────────────────────────────┤
│  TECH PROFILE                                       │
│  • Pengguna aktif WhatsApp                          │
│  • HP Android entry-level                           │
│  • Tidak sabar dengan form yang panjang             │
└─────────────────────────────────────────────────────┘
```

### 👤 Persona 2 — Pak Haerul *(Officer Dinas Perhubungan)*

```
┌─────────────────────────────────────────────────────┐
│  Haerul Anwar, 44 tahun                             │
│  Staf teknis Dinas Perhubungan Kabupaten Lombok Tengah       │
├─────────────────────────────────────────────────────┤
│  PAIN POINTS                                        │
│  • Terima laporan dari banyak sumber (WA, telpon,   │
│    datang langsung) — sering overlap dan terlewat   │
│  • Tidak ada sistem prioritas — semua laporan       │
│    dianggap sama penting                            │
│  • Sulit buat laporan rekapitulasi bulanan untuk    │
│    Bupati dan DPRD Lombok Tengah                    │
├─────────────────────────────────────────────────────┤
│  GOALS                                              │
│  • Satu tempat untuk semua laporan wilayahnya       │
│  • Bisa filter dan prioritaskan berdasarkan         │
│    severity dan lokasi                              │
│  • Bisa export data untuk laporan dinas             │
├─────────────────────────────────────────────────────┤
│  TECH PROFILE                                       │
│  • Familiar dengan Excel                           │
│  • Tidak terlalu tech-savvy, butuh UI yang          │
│    intuitif dan tidak perlu training panjang        │
└─────────────────────────────────────────────────────┘
```

### 👤 Persona 3 — Admin Sistem *(Internal)*

```
┌─────────────────────────────────────────────────────┐
│  Admin Internal FixMyRoad                           │
├─────────────────────────────────────────────────────┤
│  RESPONSIBILITIES                                   │
│  • Onboarding akun officer per kabupaten/kota       │
│  • Moderasi laporan spam/duplikat                   │
│  • Monitor kesehatan platform (anomali data)        │
│  • Generate laporan nasional untuk stakeholder      │
└─────────────────────────────────────────────────────┘
```

---

## 5. Feature Scope

### Priority Legend

| Badge | Arti |
|-------|------|
| `P0` | **Must Have** — MVP tidak bisa launch tanpa ini |
| `P1` | **Should Have** — Penting tapi tidak memblokir launch |
| `P2` | **Nice to Have** — Iterasi berikutnya |

---

### 5.1 Fitur Warga (Reporter)

| ID | Fitur | Prioritas | Notes |
|----|-------|:---------:|-------|
| F01 | Register & Login via email + password | `P0` | |
| F02 | Buat laporan: foto (max 3) + deskripsi + GPS otomatis | `P0` | Kompres foto di client |
| F03 | Pilih **kategori** fasilitas jalan | `P0` | Lihat kategori di bawah |
| F04 | Pilih severity: ringan / sedang / berat | `P0` | Visual card selector |
| F05 | Lihat peta publik semua laporan | `P0` | Marker clustered + filter kategori |
| F06 | Tracking status laporan sendiri + timeline | `P0` | |
| F07 | Notifikasi in-app saat status berubah | `P1` | Badge di navbar |
| F08 | Upvote laporan orang lain | `P1` | Validasi komunitas |
| F09 | Edit / hapus laporan sendiri (hanya jika masih `menunggu`) | `P1` | |
| F10 | Share laporan ke media sosial | `P2` | Open Graph meta |
| F11 | Komentar pada laporan | `P2` | |
| F12 | Drag pin untuk koreksi lokasi GPS | `P2` | |

### 5.1.1 Kategori Laporan
| Kategori | Contoh Kerusakan | Icon |
|---|---|---|
| `traffic_light` | Lampu merah mati, error, atau pecah | 🚦 |
| `rambu` | Rambu patah, hilang, pudar, tertutup pohon | 🛑 |
| `lampu_jalan` | PJU mati, tiang miring/roboh, kabel menjuntai | 💡 |
| `marka_jalan` | Garis jalan hilang/pudar, zebra cross tidak terlihat | ➖ |
| `fasilitas_pejalan_kaki` | Trotoar berkerusakan, fasilitas difabel rusak, zebra cross rusak | 🚶 |
| `halte` | Atap halte bocor, kursi rusak, halte kotor/roboh | 🚏 |
| `lainnya` | Kerusakan fasilitas lalu lintas yang tidak masuk kategori di atas | 📋 |

### 5.2 Fitur Dinas Perhubungan (Officer)

| ID | Fitur | Prioritas | Notes |
|----|-------|:---------:|-------|
| F13 | Dashboard laporan masuk per wilayah | `P0` | |
| F14 | Update status laporan + catatan internal | `P0` | State machine terkontrol |
| F15 | Upload foto "after" sebagai bukti selesai | `P0` | |
| F16 | Tolak laporan dengan wajib isi alasan | `P0` | |
| F17 | Filter: status, **kategori**, severity, tanggal, kecamatan | `P1` | |
| F18 | Export laporan ke CSV | `P1` | |
| F19 | Statistik ringkasan wilayah per kategori | `P1` | Card summary di dashboard |
| F20 | Assign laporan ke anggota tim | `P2` | |

### 5.3 Fitur Admin

| ID | Fitur | Prioritas | Notes |
|----|-------|:---------:|-------|
| F21 | Manajemen user: lihat, edit role, suspend | `P0` | |
| F22 | Assign officer ke wilayah (region_id) | `P0` | |
| F23 | Moderasi laporan: hapus spam / duplikat | `P0` | |
| F24 | Kelola data regions & kategori | `P0` | |
| F25 | Dashboard analytics nasional per kategori | `P1` | Chart per wilayah, per status, per kategori |
| F26 | Audit log semua perubahan penting | `P1` | |
| F27 | Export data nasional | `P1` | |

---

## 6. User Stories

### 🗂️ Epic 1: Pelaporan

| ID | User Story | Acceptance Criteria |
|----|-----------|---------------------|
| US-01 | Sebagai **warga**, saya ingin **memfoto kerusakan fasilitas jalan dan melaporkannya** agar laporan saya tercatat dengan bukti visual | Form bisa submit dengan min. 1 foto valid; foto tersimpan di server |
| US-02 | Sebagai **warga**, saya ingin **lokasi terdeteksi otomatis via GPS** agar tidak perlu ketik alamat manual | Koordinat lat/lng terisi otomatis; reverse geocoding tampilkan nama jalan |
| US-03 | Sebagai **warga**, saya ingin **memilih kategori kerusakan** agar laporan tersortir ke tim yang tepat | Selector 8 kategori dengan icon; wajib dipilih sebelum submit |
| US-04 | Sebagai **warga**, saya ingin **memilih tingkat kerusakan** agar dinas tahu mana yang harus diprioritaskan | Visual selector 3 opsi (ringan/sedang/berat) dengan icon dan deskripsi |
| US-05 | Sebagai **warga**, saya ingin **laporan selesai dalam < 2 menit** agar pengalaman melapor tidak melelahkan | Form maksimal 5 field wajib; submit tanpa reload halaman |

### 🗂️ Epic 2: Tracking & Transparansi

| ID | User Story | Acceptance Criteria |
|----|-----------|---------------------|
| US-06 | Sebagai **warga**, saya ingin **melihat status laporan saya dan histori perubahannya** | Timeline status tampil kronologis dengan timestamp |
| US-07 | Sebagai **warga**, saya ingin **mendapat notifikasi saat status berubah** | Badge notifikasi muncul di navbar; klik masuk ke detail laporan |
| US-08 | Sebagai **warga**, saya ingin **filter peta berdasarkan kategori** agar saya bisa lihat laporan rambu/lampu/fasilitas_pejalan_kaki secara terpisah | Checkbox filter kategori di pojok peta; marker berubah sesuai filter |
| US-09 | Sebagai **warga**, saya ingin **melihat foto sebelum dan sesudah perbaikan** sebagai bukti bahwa laporan ditindaklanjuti | Tab before/after tersedia di detail laporan jika foto after sudah diupload |

### 🗂️ Epic 3: Manajemen Dinas

| ID | User Story | Acceptance Criteria |
|----|-----------|---------------------|
| US-10 | Sebagai **officer**, saya ingin **melihat semua laporan di wilayah saya** dalam satu dashboard | Hanya laporan dengan `region_id` yang cocok yang tampil |
| US-11 | Sebagai **officer**, saya ingin **filter laporan berdasarkan kategori** agar saya bisa fokus ke jenis kerusakan tertentu | Filter kategori di dashboard; default tampil semua |
| US-12 | Sebagai **officer**, saya ingin **mengubah status laporan** dan menambah catatan progress | Status hanya bisa transisi sesuai state machine; catatan tersimpan |
| US-13 | Sebagai **officer**, saya ingin **menolak laporan** dengan memberikan alasan yang jelas | Field `reject_reason` wajib diisi sebelum bisa tolak; alasan tampil ke reporter |
| US-14 | Sebagai **officer**, saya ingin **export laporan ke CSV** untuk pelaporan internal dinas | File CSV berisi semua kolom relevan termasuk kategori; filter sebelum export tetap berlaku |

### 🗂️ Epic 4: Administrasi

| ID | User Story | Acceptance Criteria |
|----|-----------|---------------------|
| US-15 | Sebagai **admin**, saya ingin **onboard officer baru** dengan assign ke wilayah tertentu | Admin bisa set role = officer dan region_id dari panel admin |
| US-16 | Sebagai **admin**, saya ingin **hapus laporan spam** tanpa mengganggu laporan valid lain | Hard delete hanya dari panel admin; konfirmasi dialog sebelum hapus |
| US-17 | Sebagai **admin**, saya ingin **lihat ringkasan per kategori** (total per kategori, % selesai, avg waktu respons per kategori) | Dashboard menampilkan breakdown kategori dengan grafik pie/bar |

---

## 7. User Flows

### 7.1 Flow Utama: Warga Membuat Laporan

```
[Buka App]
     │
     ▼
[Homepage / Peta Publik]
     │
     ├─► Belum login?
     │         │
     │         ▼
     │   [Login / Register] ──► [Dashboard Warga]
     │                                │
     └─► Sudah login ────────────────►│
                                      │
                                      ▼
                              [Klik "+ Laporan Baru"]
                                      │
                                      ▼
                              ┌───────────────────┐
                              │   FORM LAPORAN    │
                              │                   │
                              │ 1. Upload foto    │
                              │    (max 3, drag)  │
                              │ 2. GPS auto-fill  │
                              │    (atau drag pin)│
                              │ 3. Pilih kategori │
                              │ 4. Judul & desc   │
                              │ 5. Pilih severity │
                              └─────────┬─────────┘
                                        │
                                        ▼
                              [Validasi Client-side]
                                        │
                              ┌─────────┴────────┐
                              │                  │
                           Gagal               Berhasil
                              │                  │
                        [Tampil error]    [Submit ke API]
                                                 │
                                                 ▼
                                        [Toast: Berhasil!]
                                        [Redirect ke Detail]
```

### 7.2 Flow Officer: Update Status Laporan

```
[Login sebagai Officer]
          │
          ▼
[Dashboard Officer]
   Inbox laporan masuk (filter default: menunggu)
          │
          ▼
[Klik laporan]
          │
          ▼
   ┌─────────────────────────────────────────┐
   │          DETAIL LAPORAN                 │
   │                                         │
   │  Foto + Peta + Deskripsi + Severity     │
   │  Status saat ini: [menunggu]            │
   │                                         │
   │  [Verifikasi] [Tolak]                   │
   └─────────────────────────────────────────┘
          │
          ├─► Klik Verifikasi
          │         └─► Status → diverifikasi
          │             Notif ke reporter
          │
          └─► Klik Tolak
                    └─► Modal: wajib isi alasan
                        Status → ditolak
                        Notif ke reporter
```

---

## 8. Non-Functional Requirements

### 8.1 Performance

| Requirement | Target | Metode Pengukuran |
|------------|--------|-------------------|
| First Contentful Paint | < 1.5 detik | Lighthouse |
| Time to Interactive | < 3 detik | Lighthouse |
| Peta load (100 marker) | < 2 detik | Manual test |
| API response time (P95) | < 500ms | Server log |
| Upload foto (500KB) | < 5 detik | Manual test |

### 8.2 Reliability & Security

| Requirement | Target |
|------------|--------|
| Uptime | 99% (lokal dev tidak berlaku) |
| JWT expiry | Access token: 15 menit / Refresh: 7 hari |
| Max upload size per foto | 5 MB (sebelum kompres) / 500 KB (sesudah kompres) |
| Max foto per laporan | 3 foto |
| Input sanitization | Semua input di-sanitize sebelum masuk DB |
| Rate limiting | 100 req/menit per IP |

### 8.3 Compatibility

| Requirement | Target |
|------------|--------|
| Browser support | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| Viewport | Mobile (320px+), Tablet (768px+), Desktop (1024px+) |
| GPS support | Browser Geolocation API — fallback ke input manual |
| Offline | Halaman peta bisa di-cache (service worker — P2) |

### 8.4 Data

| Requirement | Target |
|------------|--------|
| Retensi laporan | Minimum 2 tahun |
| Backup database | Manual export berkala (lokal dev) |
| Encoding | UTF-8 (utf8mb4 untuk emoji support) |

---

## 9. Design System

### 9.1 Color Palette

#### Category Colors (Marker Peta)
```
traffic_light  ──► Red     #DC2626
rambu        ──► Orange  #F97316
lampu_jalan  ──► Yellow  #EAB308
marka_jalan  ──► Blue    #3B82F6
fasilitas_pejalan_kaki     ──► Cyan    #06B6D4
halte      ──► Purple  #8B5CF6
lainnya     ──► Brown   #92400E
lainnya      ──► Gray    #6B7280
```

#### Status Colors
```
menunggu      ──► Amber   #F59E0B   bg: amber-100   text: amber-700
diverifikasi  ──► Blue    #3B82F6   bg: blue-100    text: blue-700
diproses      ──► Violet  #8B5CF6   bg: violet-100  text: violet-700
selesai       ──► Green   #10B981   bg: emerald-100 text: emerald-700
ditolak       ──► Red     #EF4444   bg: red-100     text: red-700
```

#### Severity Colors
```
ringan  ──► Yellow  #EAB308   bg: yellow-50   text: yellow-700
sedang  ──► Orange  #F97316   bg: orange-50   text: orange-700
berat   ──► Red     #DC2626   bg: red-50      text: red-700
```

#### Brand Colors (PrimeVue Aura overrides)
```
Primary     #2563EB   (blue-600)
Surface     #FFFFFF / #0F172A (dark)
Background  #F8FAFC / #020617 (dark)
Border      #E2E8F0 / #1E293B (dark)
```

### 9.2 Typography

```
Font Family: Inter (system fallback: -apple-system, sans-serif)

Heading 1:  2rem   / 700 weight / -0.025em tracking
Heading 2:  1.5rem / 600 weight / -0.015em tracking
Heading 3:  1.25rem/ 600 weight
Body:       1rem   / 400 weight / 1.5 line-height
Small:      0.875rem/ 400 weight
Caption:    0.75rem / 500 weight / 0.05em tracking / uppercase
```

### 9.3 Motion Design (Motion-v)

```
Page transition:    fade + translateY(8px) → 0  |  duration: 300ms  |  ease-out
Card hover:         translateY(-2px) + shadow   |  duration: 200ms  |  ease-out
Modal open:         scale(0.95→1) + opacity     |  duration: 250ms  |  spring
Toast:              translateX(100%→0)          |  duration: 350ms  |  spring
Status badge:       scale(0→1)                  |  duration: 200ms  |  bounce
Map marker:         scale(0→1) staggered        |  duration: 150ms  |  ease-out
```

### 9.4 Component Patterns

```
Card:           rounded-xl  border  bg-white dark:bg-slate-900  shadow-sm  p-6
Button Primary: bg-blue-600 hover:bg-blue-700  text-white  rounded-lg  px-4 py-2  font-medium
Badge Status:   rounded-full  text-xs  font-semibold  px-2.5 py-0.5  uppercase tracking-wide
Input:          border-slate-300  rounded-lg  px-3 py-2  focus:ring-2 focus:ring-blue-500
Sidebar:        bg-slate-950  text-slate-100  w-64  (collapsed: w-16)
```

### 9.5 Layout Grid

```
Mobile  (<768px):   Single column, full-width components
Tablet  (768-1024): 2-column grid for cards
Desktop (>1024px):  Sidebar (256px) + Main content (flex-1)
                    Main content max-width: 1280px
```

---

## 10. Out of Scope (MVP)

> Items berikut **tidak akan** dibangun di fase MVP. Didokumentasikan agar tidak terjadi scope creep.

| Item | Alasan Ditunda |
|------|---------------|
| Mobile app native (iOS/Android) | MVP web responsive sudah cukup untuk validasi |
| Integrasi SIMA / SIPD pemerintah | Butuh MoU dan akses API dari Kemendagri |
| Estimasi biaya perbaikan otomatis | Butuh data BPS dan HSPK yang kompleks |
| Sistem tender / lelang pengerjaan | Out of scope untuk civic reporting tool |
| Google OAuth / SSO | Email + password cukup untuk MVP |
| Push notification (browser/mobile) | In-app notification sudah cukup |
| Pembayaran apapun | Produk ini gratis untuk publik |
| Multi-bahasa (i18n) | Bahasa Indonesia only untuk MVP |
| Offline mode (PWA) | Butuh service worker; ditunda ke v1.1 |

---

## 11. Success Metrics

### 11.1 KPI Utama (3 Bulan Pertama)

| Metric | Baseline | Target | Cara Ukur |
|--------|----------|--------|-----------|
| Total laporan masuk | 0 | 500+ | DB count |
| % laporan ditindaklanjuti (bukan `menunggu`) | - | > 60% | DB query |
| Rata-rata waktu `menunggu → diverifikasi` | - | < 3 hari | Timestamp diff |
| Rata-rata waktu `diverifikasi → selesai` | - | < 14 hari | Timestamp diff |
| User aktif bulanan (reporter) | 0 | 200+ | DB count |
| Officer aktif (login > 3x/minggu) | 0 | 80% dari terdaftar | Server log |

### 11.2 Product Health Metrics

| Metric | Target |
|--------|--------|
| Laporan dengan foto valid | > 95% |
| Laporan dengan koordinat GPS valid | > 90% |
| Error rate API | < 1% |
| Waktu submit laporan (median) | < 2 menit |

---

## 12. Timeline MVP

```
MINGGU 1 ─────────────────────────────────────────────
  Backend:   Setup Express + MySQL + auth (JWT)
  Frontend:  Scaffold Vue 3 + PrimeVue + routing
  DB:        Create semua tabel + seed data

MINGGU 2 ─────────────────────────────────────────────
  Backend:   API reports (CRUD) + upload foto (Multer)
  Frontend:  Form laporan (foto + GPS + severity)
             Peta publik (Leaflet + marker cluster)

MINGGU 3 ─────────────────────────────────────────────
  Backend:   API status update + notifikasi in-app
  Frontend:  Dashboard reporter (my reports + timeline)
             Dashboard officer (inbox + update status)

MINGGU 4 ─────────────────────────────────────────────
  Backend:   Export CSV + admin endpoints
  Frontend:  Admin panel + polish UI + animasi Motion-v
  QA:        Cross-browser test + mobile test
  Deploy:    Local production build test
```
