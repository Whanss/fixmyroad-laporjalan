# 🗄️ Database Schema
## FixMyRoad — MySQL 8+

---

> **Engine** `MySQL 8.0+` &nbsp;|&nbsp; **Charset** `utf8mb4_unicode_ci` &nbsp;|&nbsp; **Last Updated** `2025`
>
> ⚠️ Gunakan MySQL 8.0+ karena schema ini menggunakan `DEFAULT (UUID())` yang tidak tersedia di versi lama.

---

## 📌 Table of Contents

1. [ERD Overview](#1-erd-overview)
2. [Setup Database](#2-setup-database)
3. [Tables](#3-tables)
4. [Triggers](#4-triggers)
5. [Indexes & Performance](#5-indexes--performance)
6. [Seed Data](#6-seed-data)
7. [File Storage](#7-file-storage)
8. [Migration Guide](#8-migration-guide)

---

## 1. ERD Overview

```
┌──────────┐         ┌──────────────────────────────────────────────┐
│ regions  │         │                  reports                     │
│──────────│         │──────────────────────────────────────────────│
│ id  (PK) │◄──┐     │ id           (PK)                            │
│ name     │   │     │ reporter_id  (FK → profiles.id)              │
│ province │   │     │ title                                        │
│ code     │   └─────│ region_id    (FK → regions.id)               │
└──────────┘         │ severity     ENUM                            │
                     │ status       ENUM                            │
┌──────────┐         │ lat, lng                                     │
│ profiles │         │ address                                      │
│──────────│         │ upvote_count                                 │
│ id  (PK) │◄────────│ officer_notes                                │
│ email    │    │    │ reject_reason                                │
│ password │    │    │ created_at, updated_at                       │
│ role     │    │    └─────────────────┬────────────────────────────┘
│ region_id│    │                      │
└──────────┘    │          ┌───────────┼─────────────────┐
     ▲          │          │           │                 │
     │          │          ▼           ▼                 ▼
     │     ┌────┴──────┐  ┌─────────────────┐  ┌──────────────────┐
     │     │r_upvotes  │  │ r_status_history│  │  report_photos   │
     │     │───────────│  │─────────────────│  │──────────────────│
     │     │report_id  │  │ report_id (FK)  │  │ report_id   (FK) │
     └─────│user_id    │  │ old_status      │  │ storage_path     │
           │created_at │  │ new_status      │  │ url              │
           └───────────┘  │ changed_by (FK) │  │ is_cover         │
                          │ note            │  │ type  ENUM       │
                          │ created_at      │  │ uploaded_by (FK) │
                          └─────────────────┘  └──────────────────┘

                          ┌─────────────────┐
                          │  notifications  │
                          │─────────────────│
                          │ user_id    (FK)  │
                          │ type            │
                          │ title           │
                          │ message         │
                          │ report_id  (FK) │
                          │ is_read         │
                          └─────────────────┘
```

---

## 2. Setup Database

```sql
-- Buat database
CREATE DATABASE fixmyroad
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fixmyroad;
```

---

## 3. Tables

### 3.1 `regions`
> Wilayah administratif kabupaten/kota. **Dibuat pertama** karena direferensi tabel lain.

```sql
CREATE TABLE regions (
  id         CHAR(36)     NOT NULL PRIMARY KEY DEFAULT (UUID()),
  name       VARCHAR(100) NOT NULL COMMENT 'Contoh: Kota Bandung, Kab. Garut',
  province   VARCHAR(100) NOT NULL COMMENT 'Contoh: Jawa Barat',
  code       VARCHAR(10)  NULL UNIQUE COMMENT 'Kode BPS: 3273',
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT = 'Wilayah administratif kabupaten/kota';
```

| Kolom | Type | Constraint | Keterangan |
|-------|------|-----------|-----------|
| `id` | CHAR(36) | PK, DEFAULT UUID() | Primary key |
| `name` | VARCHAR(100) | NOT NULL | Nama wilayah |
| `province` | VARCHAR(100) | NOT NULL | Nama provinsi |
| `code` | VARCHAR(10) | UNIQUE | Kode BPS |

---

### 3.2 `profiles`
> Data user — satu baris per user terdaftar.

```sql
CREATE TABLE profiles (
  id         CHAR(36)     NOT NULL PRIMARY KEY DEFAULT (UUID()),
  full_name  VARCHAR(100) NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL COMMENT 'bcrypt hash, cost factor 12',
  phone      VARCHAR(20)  NULL,
  avatar_url TEXT         NULL,
  role       ENUM('reporter','officer','admin')
                          NOT NULL DEFAULT 'reporter',
  region_id  CHAR(36)     NULL COMMENT 'Hanya diisi untuk role officer',
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                          ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_profiles_region
    FOREIGN KEY (region_id) REFERENCES regions(id)
    ON DELETE SET NULL
) COMMENT = 'User accounts';
```

| Kolom | Type | Constraint | Keterangan |
|-------|------|-----------|-----------|
| `id` | CHAR(36) | PK | |
| `email` | VARCHAR(150) | UNIQUE NOT NULL | Login identifier |
| `password` | VARCHAR(255) | NOT NULL | bcrypt hash (cost: 12) |
| `role` | ENUM | DEFAULT `reporter` | Menentukan akses |
| `region_id` | CHAR(36) | FK → regions | Hanya untuk officer |

---

### 3.3 `reports`
> **Tabel utama** — setiap laporan kerusakan fasilitas perlengkapan jalan.

```sql
CREATE TABLE reports (
  id            CHAR(36)       NOT NULL PRIMARY KEY DEFAULT (UUID()),
  reporter_id   CHAR(36)       NOT NULL,
  title         VARCHAR(200)   NOT NULL,
  description   TEXT           NULL,
  category                     ENUM(
    'traffic_light',
    'rambu',
    'lampu_jalan',
    'marka_jalan',
    'fasilitas_pejalan_kaki',
    'halte',
    'lainnya'
  )                            NOT NULL DEFAULT 'lainnya'
                               COMMENT 'Kategori fasilitas jalan yang rusak',
  severity      ENUM('ringan','sedang','berat')
                               NOT NULL,
  status        ENUM('menunggu','diverifikasi','diproses','selesai','ditolak')
                               NOT NULL DEFAULT 'menunggu',

  -- Lokasi
  lat           DECIMAL(10,8)  NOT NULL COMMENT 'Latitude, contoh: -8.71230000',
  lng           DECIMAL(11,8)  NOT NULL COMMENT 'Longitude, contoh: 116.27650000',
  address       TEXT           NULL     COMMENT 'Hasil reverse geocoding Nominatim',
  region_id     CHAR(36)       NULL,

  -- Counter & notes
  upvote_count  INT            NOT NULL DEFAULT 0,
  officer_notes TEXT           NULL COMMENT 'Catatan internal, tidak tampil publik',
  reject_reason TEXT           NULL COMMENT 'Wajib diisi saat status = ditolak',

  created_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
                               ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_reports_reporter
    FOREIGN KEY (reporter_id) REFERENCES profiles(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_reports_region
    FOREIGN KEY (region_id) REFERENCES regions(id)
    ON DELETE SET NULL,

  INDEX idx_status   (status),
  INDEX idx_category (category),
  INDEX idx_region   (region_id),
  INDEX idx_reporter (reporter_id),
  INDEX idx_location (lat, lng),
  INDEX idx_created  (created_at DESC)
) COMMENT = 'Laporan kerusakan fasilitas perlengkapan jalan';
```

| Kolom | Type | Keterangan |
|-------|------|-----------|
| `category` | ENUM | Jenis fasilitas: traffic_light, rambu, lampu_jalan, marka_jalan, fasilitas_pejalan_kaki, halte, lainnya |
| `severity` | ENUM | `ringan` / `sedang` / `berat` |
| `status` | ENUM | Lifecycle laporan (lihat FSM di ADR-004) |
| `lat` / `lng` | DECIMAL | Koordinat GPS 8 desimal |
| `address` | TEXT | Nama jalan dari Nominatim reverse geocoding |
| `officer_notes` | TEXT | Hidden dari publik — catatan internal dinas |
| `reject_reason` | TEXT | Visible ke reporter — wajib isi saat tolak |
| `upvote_count` | INT | Cache count, di-sync via trigger |

---

### 3.4 `report_photos`
> Foto yang dilampirkan. **Max 3 foto per laporan** (enforced di application layer).

```sql
CREATE TABLE report_photos (
  id           CHAR(36)   NOT NULL PRIMARY KEY DEFAULT (UUID()),
  report_id    CHAR(36)   NOT NULL,
  storage_path TEXT       NOT NULL COMMENT 'Path relatif: report-photos/{id}/file.jpg',
  url          TEXT       NOT NULL COMMENT 'URL publik untuk ditampilkan',
  is_cover     TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1 = foto utama untuk thumbnail peta',
  type         ENUM('before','after')
                          NOT NULL DEFAULT 'before',
  uploaded_by  CHAR(36)   NULL COMMENT 'Reporter untuk before, officer untuk after',
  created_at   TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_photos_report
    FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_photos_uploader
    FOREIGN KEY (uploaded_by) REFERENCES profiles(id)
    ON DELETE SET NULL,

  INDEX idx_photos_report (report_id),
  INDEX idx_photos_type   (report_id, type)
) COMMENT = 'Foto bukti laporan — before dan after perbaikan';
```

| Kolom | Type | Keterangan |
|-------|------|-----------|
| `storage_path` | TEXT | Path di filesystem: `report-photos/{report_id}/file.jpg` |
| `url` | TEXT | URL publik: `http://localhost:3001/storage/report-photos/...` |
| `is_cover` | TINYINT(1) | Foto pertama = cover untuk thumbnail di peta |
| `type` | ENUM | `before` = foto rusak, `after` = foto sesudah diperbaiki |

---

### 3.5 `report_status_history`
> Log **immutable** setiap perubahan status. Tidak boleh di-DELETE atau di-UPDATE.

```sql
CREATE TABLE report_status_history (
  id         CHAR(36)    NOT NULL PRIMARY KEY DEFAULT (UUID()),
  report_id  CHAR(36)    NOT NULL,
  old_status VARCHAR(20) NULL    COMMENT 'NULL untuk status awal (menunggu)',
  new_status VARCHAR(20) NOT NULL,
  changed_by CHAR(36)    NOT NULL,
  note       TEXT        NULL    COMMENT 'Alasan perubahan status',
  created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_history_report
    FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_history_changer
    FOREIGN KEY (changed_by) REFERENCES profiles(id)
    ON DELETE CASCADE,

  INDEX idx_history_report  (report_id),
  INDEX idx_history_created (created_at DESC)
) COMMENT = 'Audit log perubahan status laporan — immutable';
```

---

### 3.6 `report_upvotes`
> Konfirmasi komunitas. **Composite PK** mencegah satu user upvote dua kali.

```sql
CREATE TABLE report_upvotes (
  report_id  CHAR(36)  NOT NULL,
  user_id    CHAR(36)  NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (report_id, user_id),

  CONSTRAINT fk_upvotes_report
    FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_upvotes_user
    FOREIGN KEY (user_id) REFERENCES profiles(id)
    ON DELETE CASCADE
) COMMENT = 'Upvote komunitas — satu user sekali per laporan';
```

---

### 3.7 `notifications`
> In-app notification. Di-poll frontend setiap 30 detik saat user aktif.

```sql
CREATE TABLE notifications (
  id         CHAR(36)   NOT NULL PRIMARY KEY DEFAULT (UUID()),
  user_id    CHAR(36)   NOT NULL,
  type       ENUM(
    'status_changed',
    'new_report_in_region',
    'report_assigned'
  )                     NOT NULL,
  title      VARCHAR(100) NOT NULL,
  message    TEXT       NOT NULL,
  report_id  CHAR(36)   NULL COMMENT 'Laporan terkait (jika ada)',
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_notif_user
    FOREIGN KEY (user_id) REFERENCES profiles(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_notif_report
    FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE SET NULL,

  INDEX idx_notif_user    (user_id, is_read),
  INDEX idx_notif_created (created_at DESC)
) COMMENT = 'In-app notifications';
```

---

## 4. Triggers

### 4.1 Auto-log status history saat status berubah

```sql
DELIMITER $$

CREATE TRIGGER trg_reports_status_history
AFTER UPDATE ON reports
FOR EACH ROW
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO report_status_history
      (id, report_id, old_status, new_status, changed_by)
    VALUES
      (UUID(), NEW.id, OLD.status, NEW.status, NEW.reporter_id);
    -- NOTE: changed_by di-override secara eksplisit dari aplikasi
    -- Trigger ini hanya sebagai safety net
  END IF;
END$$

DELIMITER ;
```

> **Catatan:** Aplikasi selalu INSERT ke `report_status_history` secara eksplisit dengan `changed_by` yang benar (officer/admin) sebelum UPDATE `reports.status`. Trigger ini adalah safety net.

---

### 4.2 Auto-sync upvote_count

```sql
DELIMITER $$

CREATE TRIGGER trg_upvote_after_insert
AFTER INSERT ON report_upvotes
FOR EACH ROW
BEGIN
  UPDATE reports
  SET upvote_count = upvote_count + 1
  WHERE id = NEW.report_id;
END$$

CREATE TRIGGER trg_upvote_after_delete
AFTER DELETE ON report_upvotes
FOR EACH ROW
BEGIN
  UPDATE reports
  SET upvote_count = GREATEST(upvote_count - 1, 0)
  WHERE id = OLD.report_id;
END$$

DELIMITER ;
```

---

## 5. Indexes & Performance

| Tabel | Index | Kegunaan |
|-------|-------|---------|
| `reports` | `idx_category` | Filter by kategori di peta dan dashboard |
| `reports` | `idx_region` | Filter laporan per wilayah officer |
| `reports` | `idx_reporter` | Ambil laporan milik satu reporter |
| `reports` | `idx_location` | Bounding box query untuk peta |
| `reports` | `idx_created` | Sort by terbaru (DESC) |
| `report_photos` | `idx_photos_type` | Ambil foto before/after per laporan |
| `notifications` | `idx_notif_user` | Ambil notif belum dibaca per user |
| `report_status_history` | `idx_history_report` | Timeline status per laporan |

### Query Contoh: Laporan dalam Bounding Box (Peta)

```sql
SELECT
  r.id, r.title, r.status, r.severity,
  r.lat, r.lng, r.upvote_count,
  p.url AS cover_url
FROM reports r
LEFT JOIN report_photos p
  ON p.report_id = r.id AND p.is_cover = 1
WHERE r.lat BETWEEN ? AND ?
  AND r.lng BETWEEN ? AND ?
ORDER BY r.created_at DESC
LIMIT 200;
```

---

## 6. Seed Data

> Untuk development. Password semua akun: `Password123!` (hash di bawah = bcrypt cost 12)

```sql
-- ─── Regions (Kecamatan di Lombok Tengah) ────────────────────────────
INSERT INTO regions (id, name, province, code) VALUES
  ('reg-pry', 'Praya',           'Nusa Tenggara Barat', '5202010'),
  ('reg-pjt', 'Pujut',           'Nusa Tenggara Barat', '5202020'),
  ('reg-prb', 'Praya Barat',     'Nusa Tenggara Barat', '5202030'),
  ('reg-prt', 'Praya Timur',     'Nusa Tenggara Barat', '5202040'),
  ('reg-ptg', 'Praya Tengah',    'Nusa Tenggara Barat', '5202050'),
  ('reg-jng', 'Jonggat',         'Nusa Tenggara Barat', '5202060'),
  ('reg-kpp', 'Kopang',          'Nusa Tenggara Barat', '5202070'),
  ('reg-blt', 'Batukliang',      'Nusa Tenggara Barat', '5202080'),
  ('reg-blu', 'Batukliang Utara','Nusa Tenggara Barat', '5202090'),
  ('reg-jpt', 'Janapria',        'Nusa Tenggara Barat', '5202100'),
  ('reg-pgd', 'Peringgada',      'Nusa Tenggara Barat', '5202110'),
  ('reg-mju', 'Mujur',           'Nusa Tenggara Barat', '5202120');

-- ─── Admin ────────────────────────────────────────────────────────────
INSERT INTO profiles (id, full_name, email, password, role) VALUES
  ('usr-adm', 'Admin FixMyRoad',
   'admin@fixmyroad.id',
   '$2b$12$LQv3c1yqBwlVHpPjrRX.HuKTJj6P.AhPMrGJh2V9W1Q0K0KNqU6ji',
   'admin');

-- ─── Officers (Petugas Dinas Perhubungan Lombok Tengah) ────────────────────────
INSERT INTO profiles (id, full_name, email, password, role, region_id) VALUES
  ('usr-off1', 'Haerul Anwar',
   'haerul@pu-loteng.go.id',
   '$2b$12$LQv3c1yqBwlVHpPjrRX.HuKTJj6P.AhPMrGJh2V9W1Q0K0KNqU6ji',
   'officer', 'reg-pry'),

  ('usr-off2', 'Baiq Nuraini',
   'nuraini@pu-loteng.go.id',
   '$2b$12$LQv3c1yqBwlVHpPjrRX.HuKTJj6P.AhPMrGJh2V9W1Q0K0KNqU6ji',
   'officer', 'reg-pjt');

-- ─── Reporters (Warga Lombok Tengah) ─────────────────────────────────
INSERT INTO profiles (id, full_name, email, password, role) VALUES
  ('usr-rep1', 'Sahrul',       'sahrul@gmail.com',  '$2b$12$LQv3c1yqBwlVHpPjrRX.HuKTJj6P.AhPMrGJh2V9W1Q0K0KNqU6ji', 'reporter'),
  ('usr-rep2', 'Mariam',       'mariam@gmail.com',  '$2b$12$LQv3c1yqBwlVHpPjrRX.HuKTJj6P.AhPMrGJh2V9W1Q0K0KNqU6ji', 'reporter'),
  ('usr-rep3', 'Lalu Hendra',  'lalu@gmail.com',    '$2b$12$LQv3c1yqBwlVHpPjrRX.HuKTJj6P.AhPMrGJh2V9W1Q0K0KNqU6ji', 'reporter');

-- ─── Sample Reports dengan kategori bervariasi ──────────────────
INSERT INTO reports
  (id, reporter_id, title, description, category, severity, lat, lng, address, region_id)
VALUES
  ('rpt-001', 'usr-rep1',
   'rambu rusak depan Pasar Renteng',
   'kerusakan besar ±40cm di tengah jalan, sudah ada motor jatuh minggu lalu.',
   'traffic_light', 'berat', -8.71230, 116.27650,
   'Jl. TGH. Ibrahim Khalidy, Praya, Lombok Tengah',
   'reg-pry'),

  ('rpt-002', 'usr-rep2',
   'marka jalan pudar jalur menuju Mandalika',
   'Aspal mengelupas sepanjang ±50 meter, licin dan berbahaya saat hujan.',
   'traffic_light', 'sedang', -8.85420, 116.28910,
   'Jl. Bypass Mandalika, Pujut, Lombok Tengah',
   'reg-pjt'),

  ('rpt-003', 'usr-rep3',
   'Rambu batas kecepatan hilang di tikungan',
   'Rambu batas kecepatan 40km/jam sudah tidak ada, berbahaya di tikungan tajam.',
   'rambu', 'sedang', -8.73200, 116.29400,
   'Jl. Raya Praya-Selong, Praya Timur, Lombok Tengah',
   'reg-prt'),

  ('rpt-004', 'usr-rep1',
   'Lampu jalan mati sepanjang 500 meter',
   '5 titik lampu jalan mati, jalan gelap total setelah jam 8 malam.',
   'lampu_jalan', 'berat', -8.74510, 116.31200,
   'Jl. Desa Batunyala, Praya Tengah, Lombok Tengah',
   'reg-ptg'),

  ('rpt-005', 'usr-rep2',
   'cermin tikungan pecah menyebabkan kecelakaan lalu lintas',
   'Saluran lampu PJU mati sampah, saat hujan jalan tergenang 30cm.',
   'fasilitas_pejalan_kaki', 'ringan', -8.71800, 116.27100,
   'Jl. Diponegoro, Praya, Lombok Tengah',
   'reg-pry');

-- Update salah satu laporan menjadi diverifikasi
UPDATE reports SET status = 'diverifikasi' WHERE id = 'rpt-001';
INSERT INTO report_status_history
  (id, report_id, old_status, new_status, changed_by, note)
VALUES
  (UUID(), 'rpt-001', 'menunggu', 'diverifikasi', 'usr-off1',
   'Laporan valid, tim survei dijadwalkan minggu ini.');
```

---

## 7. File Storage

### Struktur Folder

```
backend/
└── storage/
    └── report-photos/
        ├── rpt-001/
        │   ├── cover_1703001234567.jpg   ← is_cover = 1
        │   └── photo_1703001235000.jpg
        ├── rpt-002/
        │   └── cover_1703001300000.jpg
        └── rpt-003/
            ├── cover_1703001400000.jpg
            └── after_1703009999999.jpg   ← type = 'after', diupload officer
```

### Environment Config

```env
# backend/.env
STORAGE_PATH=./storage/report-photos
STORAGE_BASE_URL=http://localhost:3001/storage/report-photos

# Production
STORAGE_BASE_URL=https://api.fixmyroad.id/storage/report-photos
```

### Express Static Serve

```typescript
// app.ts
import path from 'path'
app.use(
  '/storage/report-photos',
  express.static(path.join(__dirname, '../storage/report-photos'))
)
```

---

## 8. Migration Guide

### Urutan Eksekusi SQL

```
1. CREATE DATABASE fixmyroad
2. CREATE TABLE regions
3. CREATE TABLE profiles
4. CREATE TABLE reports
5. CREATE TABLE report_photos
6. CREATE TABLE report_status_history
7. CREATE TABLE report_upvotes
8. CREATE TABLE notifications
9. CREATE TRIGGER trg_reports_status_history
10. CREATE TRIGGER trg_upvote_after_insert
11. CREATE TRIGGER trg_upvote_after_delete
12. INSERT seed data (development only)
```

### Simpan semua SQL di satu file

```
backend/
└── src/
    └── db/
        ├── schema.sql     ← semua CREATE TABLE + TRIGGER
        ├── seed.sql       ← INSERT seed data
        └── connection.ts
```
