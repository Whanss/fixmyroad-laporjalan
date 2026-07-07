CREATE TABLE regions (
  id CHAR(36) NOT NULL PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  code VARCHAR(10) NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profiles (
  id CHAR(36) NOT NULL PRIMARY KEY DEFAULT (UUID()),
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  avatar_url TEXT NULL,
  role ENUM('reporter','officer','admin') NOT NULL DEFAULT 'reporter',
  region_id CHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_region FOREIGN KEY (region_id) REFERENCES regions(id)
    ON DELETE SET NULL
);

CREATE TABLE reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reporter_id CHAR(36) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  category ENUM(
    'jalan_rusak',
    'rambu',
    'lampu_jalan',
    'marka_jalan',
    'drainase',
    'trotoar',
    'jembatan',
    'lainnya'
  ) NOT NULL DEFAULT 'jalan_rusak',
  severity ENUM('ringan','sedang','berat') NOT NULL,
  status ENUM('menunggu','diverifikasi','diproses','selesai','ditolak')
    NOT NULL DEFAULT 'menunggu',
  lat DECIMAL(10,8) NOT NULL,
  lng DECIMAL(11,8) NOT NULL,
  address TEXT NULL,
  region_id CHAR(36) NULL,
  upvote_count INT NOT NULL DEFAULT 0,
  officer_notes TEXT NULL,
  reject_reason TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES profiles(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_reports_region FOREIGN KEY (region_id) REFERENCES regions(id)
    ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_category (category),
  INDEX idx_region (region_id),
  INDEX idx_reporter (reporter_id),
  INDEX idx_location (lat, lng)
);

CREATE TABLE report_photos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  report_id BIGINT UNSIGNED NOT NULL,
  storage_path TEXT NOT NULL,
  url TEXT NOT NULL,
  is_cover TINYINT(1) NOT NULL DEFAULT 0,
  type ENUM('before','after') NOT NULL DEFAULT 'before',
  uploaded_by CHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_photos_report FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_photos_uploader FOREIGN KEY (uploaded_by) REFERENCES profiles(id)
    ON DELETE SET NULL,
  INDEX idx_photos_report (report_id),
  INDEX idx_photos_type (report_id, type)
);

CREATE TABLE report_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  report_id BIGINT UNSIGNED NOT NULL,
  old_status VARCHAR(20) NULL,
  new_status VARCHAR(20) NOT NULL,
  changed_by CHAR(36) NOT NULL,
  note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_report FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_history_changer FOREIGN KEY (changed_by) REFERENCES profiles(id)
    ON DELETE CASCADE,
  INDEX idx_history_report (report_id)
);

CREATE TABLE report_upvotes (
  report_id BIGINT UNSIGNED NOT NULL,
  user_id CHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (report_id, user_id),
  CONSTRAINT fk_upvotes_report FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_upvotes_user FOREIGN KEY (user_id) REFERENCES profiles(id)
    ON DELETE CASCADE
);

CREATE TABLE notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  type ENUM('status_changed','new_report_in_region','report_assigned') NOT NULL,
  title VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  report_id BIGINT UNSIGNED NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES profiles(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_notifications_report FOREIGN KEY (report_id) REFERENCES reports(id)
    ON DELETE SET NULL,
  INDEX idx_notifications_user (user_id, is_read)
);

