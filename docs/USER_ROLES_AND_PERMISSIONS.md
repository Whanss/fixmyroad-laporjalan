# 🔐 User Roles & Permissions
## FixMyRoad

---

> **Version** `1.0.0` &nbsp;|&nbsp; **Last Updated** `2025`
>
> Dokumen ini mendefinisikan semua role, permission, dan aturan visibilitas data di platform FixMyRoad. Implementasi permission di-enforce di **backend** (middleware), bukan hanya di frontend.

---

## 📌 Table of Contents

1. [Role Overview](#1-role-overview)
2. [Public](#2-public-tanpa-login)
3. [Reporter](#3-reporter-warga)
4. [Officer](#4-officer-dinas-pu)
5. [Admin](#5-admin)
6. [Permission Matrix](#6-permission-matrix)
7. [Status Transition Rules](#7-status-transition-rules)
8. [Role Assignment Flow](#8-role-assignment-flow)
9. [Data Visibility Rules](#9-data-visibility-rules)
10. [Backend Enforcement](#10-backend-enforcement)

---

## 1. Role Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                      ROLE HIERARCHY                              │
│                                                                  │
│   👁️  PUBLIC          Baca peta & laporan (tanpa login)          │
│        │                                                         │
│        ▼                                                         │
│   👤  REPORTER        + Buat laporan, tracking, upvote           │
│        │                                                         │
│        ▼                                                         │
│   🏢  OFFICER         + Kelola laporan di wilayahnya             │
│        │                                                         │
│        ▼                                                         │
│   ⚙️  ADMIN           + Akses penuh semua data & sistem          │
└──────────────────────────────────────────────────────────────────┘
```

| Role | Siapa | Scope | Dibuat Oleh |
|------|-------|-------|-------------|
| `public` | Pengunjung tanpa login | Read-only data publik | — |
| `reporter` | Warga yang register | Laporan sendiri + interaksi | Self-register |
| `officer` | Petugas Dinas Perhubungan | Laporan di wilayah assigned | Admin |
| `admin` | Admin sistem internal | Seluruh sistem | Hardcoded / admin lain |

---

## 2. Public (Tanpa Login)

> Siapapun yang membuka platform tanpa login.

### ✅ Yang Bisa Dilakukan

| Aksi | Detail |
|------|--------|
| Lihat peta laporan | Semua marker tampil di peta |
| Lihat daftar laporan | List & filter publik |
| Lihat detail laporan | Foto, deskripsi, kategori, severity, alamat |
| Lihat status & timeline | History status tanpa nama actor |
| Lihat foto before/after | Bukti perbaikan |
| Lihat statistik publik | Total laporan, % selesai per wilayah |

### ❌ Yang Tidak Bisa Dilakukan

| Aksi | Redirect |
|------|---------|
| Buat laporan | → Halaman Login |
| Upvote laporan | → Halaman Login |
| Lihat nama lengkap reporter | Hanya tampil inisial (mis: `B***`) |
| Akses dashboard | → Halaman Login |

---

## 3. Reporter (Warga)

> Role **default** untuk semua user yang mendaftar via form register.

### 3.1 Manajemen Laporan

| Aksi | Kondisi | Keterangan |
|------|---------|-----------|
| Buat laporan baru | ✅ Selalu | Min. 1 foto + koordinat GPS valid |
| Lihat laporan sendiri | ✅ Selalu | Termasuk `officer_notes` — **tidak** |
| Edit laporan sendiri | ✅ Hanya jika `status = menunggu` | Setelah diverifikasi tidak bisa edit |
| Hapus laporan sendiri | ✅ Hanya jika `status = menunggu` | Konfirmasi dialog wajib |
| Edit laporan orang lain | ❌ | 403 Forbidden |
| Hapus laporan orang lain | ❌ | 403 Forbidden |
| Update status laporan | ❌ | Hanya officer/admin |
| Upload foto `after` | ❌ | Hanya officer/admin |

### 3.2 Interaksi Komunitas

| Aksi | Kondisi | Keterangan |
|------|---------|-----------|
| Upvote laporan orang lain | ✅ Sekali per laporan | Composite PK mencegah duplikasi |
| Batalkan upvote | ✅ Kapan saja | DELETE dari `report_upvotes` |
| Upvote laporan sendiri | ❌ | Validasi di backend |
| Komentar (P2) | ✅ | Fitur iterasi berikutnya |

### 3.3 Notifikasi

| Event | Dapat Notif? |
|-------|:-----------:|
| Status laporan sendiri berubah | ✅ |
| Laporan sendiri menerima upvote | ✅ |
| Laporan lain di sekitar (radius 5km) | ✅ (opt-in, P2) |

---

## 4. Officer (Petugas Dinas Perhubungan)

> Di-assign ke satu `region_id` oleh Admin. **Hanya bisa akses laporan di wilayahnya sendiri.**

### 4.1 Manajemen Laporan

| Aksi | Kondisi | Keterangan |
|------|---------|-----------|
| Lihat semua laporan di wilayahnya | ✅ | Filter otomatis by `region_id` |
| Lihat `officer_notes` | ✅ | Field internal — hidden dari publik |
| Update status laporan | ✅ | Sesuai state machine (lihat §7) |
| Tambah catatan officer | ✅ | Update field `officer_notes` |
| Upload foto `after` | ✅ | Bukti selesai perbaikan |
| Tolak laporan | ✅ | Wajib isi `reject_reason` |
| Lihat laporan wilayah lain | ❌ | 403 Forbidden |
| Delete laporan | ❌ | Hanya Admin |
| Edit data laporan (judul, deskripsi) | ❌ | Hanya reporter/admin |

### 4.2 Export & Analytics

| Aksi | Kondisi |
|------|---------|
| Export CSV laporan wilayahnya | ✅ |
| Lihat statistik ringkasan wilayahnya | ✅ |
| Lihat statistik wilayah lain | ❌ |
| Lihat dashboard nasional | ❌ |

### 4.3 Notifikasi

| Event | Dapat Notif? |
|-------|:-----------:|
| Laporan baru masuk di wilayahnya | ✅ |
| Laporan di-assign ke dirinya (P2) | ✅ |

---

## 5. Admin

> Akses **tidak terbatas** ke seluruh sistem tanpa batasan wilayah.

### 5.1 User Management

| Aksi | Keterangan |
|------|-----------|
| Lihat semua user | Termasuk email, role, region |
| Ganti role user | reporter ↔ officer ↔ admin |
| Assign officer ke wilayah | Set `region_id` di profile |
| Suspend user | Set flag `is_suspended` (P1) |
| Delete akun user | Hard delete — dengan konfirmasi |
| Reset password user | Generate reset link |

### 5.2 Laporan

| Aksi | Keterangan |
|------|-----------|
| Lihat semua laporan semua wilayah | Tanpa batasan `region_id` |
| Update status laporan manapun | Termasuk semua transisi yang dikunci officer |
| Re-open laporan ditolak | `ditolak → diverifikasi` — hanya admin |
| Delete laporan (moderasi) | Hard delete laporan spam/duplikat |
| Lihat `officer_notes` semua laporan | ✅ |

### 5.3 Sistem

| Aksi | Keterangan |
|------|-----------|
| Kelola data regions (CRUD) | Tambah/edit/hapus wilayah |
| Dashboard analytics nasional | KPI, grafik tren, per wilayah |
| Export data semua wilayah | CSV / JSON |
| Lihat audit log | Log semua perubahan status |

---

## 6. Permission Matrix

> ✅ = Diizinkan &nbsp;|&nbsp; ❌ = Dilarang &nbsp;|&nbsp; ⚠️ = Kondisional

### 6.1 Laporan

| Aksi | Public | Reporter | Officer | Admin |
|------|:------:|:--------:|:-------:|:-----:|
| Baca laporan (publik) | ✅ | ✅ | ✅ | ✅ |
| Baca `officer_notes` | ❌ | ❌ | ✅ | ✅ |
| Buat laporan | ❌ | ✅ | ❌ | ✅ |
| Edit laporan sendiri | ❌ | ⚠️ menunggu | ❌ | ✅ |
| Hapus laporan sendiri | ❌ | ⚠️ menunggu | ❌ | ✅ |
| Hapus laporan (moderasi) | ❌ | ❌ | ❌ | ✅ |
| Update status | ❌ | ❌ | ⚠️ wilayahnya | ✅ |
| Re-open ditolak | ❌ | ❌ | ❌ | ✅ |
| Upload foto after | ❌ | ❌ | ✅ | ✅ |
| Tambah officer_notes | ❌ | ❌ | ✅ | ✅ |

### 6.2 Upvote & Interaksi

| Aksi | Public | Reporter | Officer | Admin |
|------|:------:|:--------:|:-------:|:-----:|
| Lihat jumlah upvote | ✅ | ✅ | ✅ | ✅ |
| Beri upvote (laporan orang lain) | ❌ | ✅ | ❌ | ❌ |
| Upvote laporan sendiri | ❌ | ❌ | ❌ | ❌ |
| Batalkan upvote | ❌ | ✅ | ❌ | ❌ |

### 6.3 User & Profil

| Aksi | Public | Reporter | Officer | Admin |
|------|:------:|:--------:|:-------:|:-----:|
| Lihat profil sendiri | ❌ | ✅ | ✅ | ✅ |
| Edit profil sendiri | ❌ | ✅ | ✅ | ✅ |
| Lihat profil semua user | ❌ | ❌ | ❌ | ✅ |
| Ganti role user | ❌ | ❌ | ❌ | ✅ |
| Assign officer ke wilayah | ❌ | ❌ | ❌ | ✅ |
| Delete akun user | ❌ | ❌ | ❌ | ✅ |

### 6.4 Analytics & Export

| Aksi | Public | Reporter | Officer | Admin |
|------|:------:|:--------:|:-------:|:-----:|
| Statistik peta publik | ✅ | ✅ | ✅ | ✅ |
| Dashboard wilayah | ❌ | ❌ | ✅ | ✅ |
| Dashboard nasional | ❌ | ❌ | ❌ | ✅ |
| Export CSV wilayahnya | ❌ | ❌ | ✅ | ✅ |
| Export CSV semua wilayah | ❌ | ❌ | ❌ | ✅ |

---

## 7. Status Transition Rules

### 7.1 State Machine

```
                        ┌─────────────┐
                        │  menunggu   │ ◄──────────────────────┐
                        └──────┬──────┘                        │
                               │                               │
               ┌───────────────┼───────────────┐               │
               ▼               ▼               │               │
       [diverifikasi]      [ditolak] ◄──────────┤               │
               │               │               │               │
               ▼               │               │               │
          [diproses]  ─────────►               │               │
               │                               │               │
               ▼                               │  re-open      │
           [selesai] ──────────────────────────►  (admin only) ┘
```

### 7.2 Allowed Transitions per Role

| Transisi | Officer | Admin | Kondisi Tambahan |
|----------|:-------:|:-----:|-----------------|
| `menunggu → diverifikasi` | ✅ | ✅ | — |
| `menunggu → ditolak` | ✅ | ✅ | `reject_reason` wajib diisi |
| `diverifikasi → diproses` | ✅ | ✅ | — |
| `diverifikasi → ditolak` | ✅ | ✅ | `reject_reason` wajib diisi |
| `diproses → selesai` | ✅ | ✅ | Min. 1 foto `type='after'` sudah diupload |
| `diproses → ditolak` | ✅ | ✅ | `reject_reason` wajib diisi |
| `selesai → (apapun)` | ❌ | ✅ | Terminal state untuk officer |
| `ditolak → diverifikasi` | ❌ | ✅ | Re-open — hanya admin |

### 7.3 Implementasi di Backend

```typescript
// backend/src/utils/fsm.utils.ts

const TRANSITIONS: Record<string, string[]> = {
  menunggu:     ['diverifikasi', 'ditolak'],
  diverifikasi: ['diproses', 'ditolak'],
  diproses:     ['selesai', 'ditolak'],
  selesai:      [],          // officer tidak bisa ubah
  ditolak:      [],          // officer tidak bisa re-open
}

const ADMIN_TRANSITIONS: Record<string, string[]> = {
  ...TRANSITIONS,
  selesai: ['diverifikasi'],  // admin bisa re-open
  ditolak: ['diverifikasi'],  // admin bisa re-open
}

export function isTransitionAllowed(
  from: string,
  to: string,
  role: 'officer' | 'admin'
): boolean {
  const map = role === 'admin' ? ADMIN_TRANSITIONS : TRANSITIONS
  return map[from]?.includes(to) ?? false
}
```

---

## 8. Role Assignment Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    ROLE ASSIGNMENT FLOW                         │
│                                                                 │
│  1. User Register ──► role = 'reporter' (otomatis)             │
│                                                                 │
│  2. Admin ingin onboard officer baru:                           │
│     a. Admin buka panel admin → User Management                │
│     b. Cari user by email                                       │
│     c. Set role = 'officer'                                     │
│     d. Set region_id = (pilih wilayah dari dropdown)            │
│     e. Simpan → user sekarang bisa akses officer dashboard      │
│                                                                 │
│  3. Admin ingin jadikan admin baru:                             │
│     a. Sama dengan step 2, tapi set role = 'admin'             │
│     b. region_id = NULL (admin tidak perlu wilayah)             │
└─────────────────────────────────────────────────────────────────┘
```

> ⚠️ **Penting:** Officer **tidak bisa self-assign** dan tidak bisa assign wilayah sendiri. Selalu melalui Admin untuk memastikan setiap officer punya `region_id` yang valid.

---

## 9. Data Visibility Rules

### 9.1 Data Laporan yang Tampil Publik

```
✅ VISIBLE TO PUBLIC (tanpa login)
├── Judul laporan
├── Deskripsi
├── Kategori fasilitas (traffic_light, rambu, lampu_jalan, dll)
├── Severity (ringan/sedang/berat)
├── Foto before & after
├── Koordinat + alamat
├── Status saat ini
├── Timeline status (tanpa nama actor — hanya "Dinas Perhubungan")
├── Jumlah upvote
└── Tanggal dibuat & diupdate

❌ HIDDEN FROM PUBLIC
├── Nama lengkap reporter    → tampil: "B***" (inisial saja)
├── Email reporter
├── Nomor HP reporter
├── officer_notes            → hanya officer & admin
├── Nama officer yang menangani
└── ID internal database
```

### 9.2 PII Protection Rules

| Data | Public | Reporter (milik sendiri) | Officer | Admin |
|------|:------:|:------------------------:|:-------:|:-----:|
| Nama lengkap | Inisial | ✅ Penuh | ❌ | ✅ Penuh |
| Email | ❌ | ✅ | ❌ | ✅ |
| Nomor HP | ❌ | ✅ | ❌ | ✅ |
| officer_notes | ❌ | ❌ | ✅ | ✅ |
| Nama officer | ❌ | ❌ | ✅ | ✅ |

---

## 10. Backend Enforcement

> Permission di-enforce di **middleware level** — tidak bergantung pada frontend.

### 10.1 Auth Middleware

```typescript
// backend/src/middleware/auth.middleware.ts

export const requireAuth = (req, res, next) => {
  // Verifikasi JWT dari Authorization header
  // Attach req.user = { id, role, region_id }
}

export const requireRole = (...roles: string[]) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role))
      return res.status(403).json({ success: false, message: 'Forbidden' })
    next()
  }

export const requireRegion = (req, res, next) => {
  // Untuk officer: pastikan report.region_id === req.user.region_id
  // Admin: skip check
}
```

### 10.2 Route Protection Examples

```typescript
// reports.routes.ts

// Public — tidak butuh auth
router.get('/',           getReports)
router.get('/:id',        getReportById)

// Reporter only
router.post('/',          requireAuth, requireRole('reporter', 'admin'), createReport)
router.delete('/:id',     requireAuth, requireRole('reporter', 'admin'), deleteReport)

// Officer + Admin
router.patch('/:id/status', requireAuth, requireRole('officer', 'admin'),
                             requireRegion, updateReportStatus)
router.post('/:id/photos',  requireAuth, requireRole('officer', 'admin'),
                             requireRegion, uploadAfterPhoto)

// Admin only
router.delete('/:id/force', requireAuth, requireRole('admin'), forceDeleteReport)
```

### 10.3 HTTP Status Codes untuk Permission Error

| Situasi | HTTP Status |
|---------|:-----------:|
| Tidak ada token / token expired | `401 Unauthorized` |
| Token valid tapi role tidak cukup | `403 Forbidden` |
| Resource tidak ditemukan | `404 Not Found` |
| Officer akses wilayah lain | `403 Forbidden` |
